<?php

namespace App\Domain\Payment;

use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use Brick\Math\BigInteger;

/**
 * Fait évoluer une demande selon ses transferts attribués (docs/BLOCKCHAIN_DESIGN.md §6.4) :
 * - transfert inclus mais non solidifié → confirming (ou review_required si le délai est dépassé) ;
 * - tous solidifiés → confirmed | underpaid | overpaid selon le cumul reçu ; aucun valide → failed.
 * Le montant reçu n'additionne que les transferts réussis.
 */
final class PaymentProgress
{
    public function __construct(private readonly PaymentStateMachine $stateMachine) {}

    public function evaluate(PaymentRequest $request, string $actorType = 'system', ?string $actorId = null, bool $fromReview = false): PaymentRequest
    {
        $request->load('payments.blockchainTransfer');
        $evaluable = [PaymentStatus::Detected, PaymentStatus::Confirming];
        if ($fromReview) {
            $evaluable[] = PaymentStatus::ReviewRequired;
        }
        if ($request->payments->isEmpty() || ! in_array($request->status, $evaluable, true)) {
            return $request;
        }

        $received = BigInteger::zero();
        $hasReverted = false;
        $unsettled = [];
        foreach ($request->payments as $payment) {
            $transfer = $payment->blockchainTransfer;
            if ($transfer->tx_status !== 'success') {
                $hasReverted = true;

                continue;
            }
            $received = $received->plus($payment->amount);
            if ($transfer->finality !== 'solidified') {
                $unsettled[] = $transfer;
            }
        }

        if ((string) $received !== (string) $request->amount_received) {
            $request->update(['amount_received' => (string) $received]);
        }

        if ($unsettled !== []) {
            $timeout = (int) config('kassa.tron.confirmation.solidification_timeout_seconds');
            foreach ($unsettled as $transfer) {
                $seenAt = $transfer->block_timestamp ?? $transfer->created_at;
                if ($seenAt !== null && $seenAt->diffInSeconds(now()) > $timeout && $request->status !== PaymentStatus::ReviewRequired) {
                    return $this->stateMachine->transition($request, PaymentStatus::ReviewRequired,
                        "Finalité non atteinte en {$timeout} s pour la transaction {$transfer->tx_hash}.", $actorType, $actorId);
                }
            }

            return $request->status === PaymentStatus::Detected
                ? $this->stateMachine->transition($request, PaymentStatus::Confirming, 'Transaction incluse dans un bloc, en attente de finalité.', $actorType, $actorId)
                : $request;
        }

        if ($received->isZero()) {
            return $hasReverted
                ? $this->stateMachine->transition($request, PaymentStatus::Failed, 'Transaction annulée (revert) sur la blockchain.', $actorType, $actorId)
                : $request;
        }

        $tolerance = (int) config('kassa_payments.amount_tolerance_units', 0);
        $diff = $received->minus($request->amount_expected);

        [$to, $reason] = match (true) {
            $diff->abs()->isLessThanOrEqualTo($tolerance) => [PaymentStatus::Confirmed, 'Montant attendu reçu, finalité atteinte.'],
            $diff->isNegative() => [PaymentStatus::Underpaid, 'Montant reçu inférieur au montant attendu.'],
            default => [PaymentStatus::Overpaid, 'Montant reçu supérieur au montant attendu.'],
        };

        return $this->stateMachine->transition($request, $to, $reason, $actorType, $actorId);
    }
}
