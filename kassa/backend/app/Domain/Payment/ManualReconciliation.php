<?php

namespace App\Domain\Payment;

use App\Domain\Audit\AuditLogger;
use App\Domain\Developer\ApiException;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use App\Models\ReconciliationCase;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Interventions administratives sur les paiements : toujours motivées, auditées, et sans jamais
 * modifier les données blockchain (montant, émetteur, hash, finalité des transferts).
 */
final class ManualReconciliation
{
    public function __construct(
        private readonly PaymentMatcher $matcher,
        private readonly PaymentStateMachine $stateMachine,
        private readonly PaymentProgress $progress,
        private readonly AuditLogger $audit,
    ) {}

    public function resolveCase(ReconciliationCase $case, ?string $paymentRequestId, string $reason, User $admin): ReconciliationCase
    {
        $request = DB::transaction(function () use ($case, $paymentRequestId, $reason, $admin) {
            $case = ReconciliationCase::whereKey($case->id)->lockForUpdate()->firstOrFail();
            if ($case->status !== 'open') {
                throw ApiException::invalidRequest(409, 'case_closed', 'Ce dossier est déjà traité.');
            }
            $transfer = $case->blockchainTransfer;

            if ($paymentRequestId === null) {
                $case->update(['status' => 'dismissed', 'resolution' => $reason, 'resolved_by' => $admin->id, 'resolved_at' => now()]);
                $this->audit->record('reconciliation.dismissed', $case, $reason, null, ['transfer' => $transfer->tx_hash], $case->business_id, 'admin', $admin->id);

                return null;
            }

            $request = PaymentRequest::with('walletAddress')->lockForUpdate()->findOrFail($paymentRequestId);
            if ($request->walletAddress->address !== $transfer->to_address || $request->mode !== ($transfer->is_simulated ? 'test' : 'live')) {
                throw ApiException::invalidRequest(422, 'request_mismatch', 'Cette demande ne correspond pas à l\'adresse ou au mode du transfert.', 'payment_request_id');
            }
            if ($transfer->tx_status !== 'success' || $transfer->finality !== 'solidified') {
                throw ApiException::invalidRequest(409, 'transfer_not_final', 'Le transfert doit être réussi et solidifié avant attribution.');
            }

            if ($request->status === PaymentStatus::Expired) {
                $this->stateMachine->transition($request, PaymentStatus::ReviewRequired, $reason, 'admin', $admin->id);
            }
            if (! in_array($request->status, [PaymentStatus::Pending, PaymentStatus::Underpaid, PaymentStatus::ReviewRequired], true)) {
                throw ApiException::invalidRequest(409, 'request_not_attributable', 'Cette demande ne peut plus recevoir de transfert.');
            }

            $before = $request->only(['status', 'amount_received']);
            $this->matcher->attribute($request, $transfer, 'manual', $admin->id, $reason);
            $case->update(['status' => 'resolved', 'resolution' => $reason, 'resolved_by' => $admin->id, 'resolved_at' => now()]);
            $this->audit->record('reconciliation.resolved', $request, $reason, $before,
                ['transfer' => $transfer->tx_hash, 'amount' => $transfer->amount, 'case_id' => $case->id], $request->business_id, 'admin', $admin->id);

            return $request;
        });

        if ($request) {
            $this->progress->evaluate($request->fresh(), 'admin', $admin->id, fromReview: true);
        }

        return $case->fresh();
    }

    /** Correction motivée d'un statut en vérification manuelle (graphe : review_required → statut final). */
    public function correctStatus(PaymentRequest $request, PaymentStatus $to, string $reason, User $admin): PaymentRequest
    {
        if ($request->status !== PaymentStatus::ReviewRequired) {
            throw ApiException::invalidRequest(409, 'not_in_review', 'Seule une demande en vérification manuelle peut être corrigée.');
        }
        if (! $request->status->canTransitionTo($to)) {
            throw ApiException::invalidRequest(422, 'invalid_status', 'Statut cible non autorisé depuis la vérification manuelle.', 'status');
        }

        return DB::transaction(function () use ($request, $to, $reason, $admin) {
            $before = $request->status->value;
            $this->stateMachine->transition($request, $to, $reason, 'admin', $admin->id);
            $this->audit->record('payment.status_corrected', $request, $reason, ['status' => $before], ['status' => $to->value], $request->business_id, 'admin', $admin->id);

            return $request;
        });
    }
}
