<?php

namespace App\Domain\Payment;

use App\Enums\PaymentStatus;
use App\Models\BlockchainTransfer;
use App\Models\Payment;
use App\Models\PaymentRequest;
use App\Models\ReconciliationCase;
use App\Models\WalletAddress;
use Brick\Math\BigInteger;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Attribution d'un transfert USDT vérifié à une demande (docs/BLOCKCHAIN_DESIGN.md §6.3) :
 * exact → complément d'un paiement partiel → montant tronqué à 4 ou 2 décimales ;
 * plusieurs correspondances → dossier de rapprochement « ambiguous » ;
 * demande expirée encore en délai de grâce → dossier « late_payment » + review_required ;
 * aucune correspondance : une seule demande active sur l'adresse → attribution « auto_single_candidate »
 * (partiel ou excédentaire), plusieurs → dossier « unmatched_amount », aucune → transfert non attribué
 * (l'adresse du commerçant peut recevoir d'autres fonds).
 */
final class PaymentMatcher
{
    public function __construct(
        private readonly PaymentStateMachine $stateMachine,
        private readonly PaymentProgress $progress,
    ) {}

    /** @return array{outcome: string, payment_request_id: ?string, case_id: ?string} */
    public function match(BlockchainTransfer $transfer): array
    {
        if ($transfer->kind !== 'trc20' || $transfer->tx_status !== 'success') {
            return $this->result('ignored');
        }

        $result = DB::transaction(function () use ($transfer) {
            $locked = BlockchainTransfer::whereKey($transfer->id)->lockForUpdate()->firstOrFail();
            if (Payment::where('blockchain_transfer_id', $locked->id)->exists()) {
                return $this->result('already_attributed');
            }
            if (ReconciliationCase::where('blockchain_transfer_id', $locked->id)->exists()) {
                return $this->result('already_in_review');
            }

            $mode = $locked->is_simulated ? 'test' : 'live';
            $at = $locked->block_timestamp ?? now();
            $amount = BigInteger::of($locked->amount);

            $walletIds = WalletAddress::where('network', $locked->network)->where('address', $locked->to_address)->pluck('id');
            $candidates = PaymentRequest::whereIn('wallet_address_id', $walletIds)
                ->where('mode', $mode)
                ->where('created_at', '<=', $at->copy()->addSeconds((int) config('kassa_payments.clock_skew_seconds')))
                ->where(fn ($q) => $q
                    ->whereIn('status', [PaymentStatus::Pending, PaymentStatus::Detected, PaymentStatus::Confirming, PaymentStatus::Underpaid])
                    ->orWhere(fn ($q) => $q->where('status', PaymentStatus::Expired)->where('grace_until', '>=', $at)))
                ->whereNull('underpaid_accepted_at')
                ->orderBy('created_at')
                ->lockForUpdate()
                ->get();

            [$active, $expired] = $candidates->partition(fn (PaymentRequest $r) => $r->status !== PaymentStatus::Expired);
            $unpaid = $active->filter(fn (PaymentRequest $r) => BigInteger::of($r->amount_received)->isZero());

            $exact = $unpaid->filter(fn (PaymentRequest $r) => $amount->isEqualTo($r->amount_expected));
            $complement = $active->filter(fn (PaymentRequest $r) => ! BigInteger::of($r->amount_received)->isZero()
                && $amount->isEqualTo(BigInteger::of($r->amount_expected)->minus($r->amount_received)));
            $truncated = $unpaid->filter(fn (PaymentRequest $r) => ! $amount->isEqualTo($r->amount_expected) && $this->isTruncationOf($amount, $r->amount_expected));
            $late = $expired->filter(fn (PaymentRequest $r) => $amount->isEqualTo($r->amount_expected) || $this->isTruncationOf($amount, $r->amount_expected));

            $all = $exact->merge($complement)->merge($truncated)->merge($late)->unique('id');

            if ($all->count() > 1) {
                return $this->openCase($locked, 'ambiguous', $all);
            }
            if ($late->count() === 1 && $all->count() === 1) {
                $request = $late->first();
                $case = $this->openCase($locked, 'late_payment', $late);
                $this->stateMachine->transition($request, PaymentStatus::ReviewRequired,
                    "Paiement reçu après expiration (transaction {$locked->tx_hash}).", 'system');

                return $case;
            }

            $kind = match (true) {
                $exact->count() === 1 => 'auto_exact',
                $complement->count() === 1 => 'auto_complement',
                $truncated->count() === 1 => 'auto_tolerance',
                default => null,
            };

            if ($kind === null) {
                // Montant sans correspondance : une seule demande active → paiement partiel ou excédentaire ;
                // plusieurs → dossier de rapprochement ; aucune → transfert sans rapport avec Kassa.
                if ($active->count() === 1) {
                    $kind = 'auto_single_candidate';
                    $all = $active;
                } elseif ($active->count() > 1) {
                    return $this->openCase($locked, 'unmatched_amount', $active);
                } elseif ($expired->count() === 1) {
                    $request = $expired->first();
                    $case = $this->openCase($locked, 'late_payment', $expired);
                    $this->stateMachine->transition($request, PaymentStatus::ReviewRequired,
                        "Paiement reçu après expiration (transaction {$locked->tx_hash}).", 'system');

                    return $case;
                } else {
                    return $this->result('unattributed');
                }
            }

            $request = $all->first();
            $this->attribute($request, $locked, $kind);

            return $this->result('attributed', $request->id);
        });

        if ($result['outcome'] === 'attributed') {
            $this->progress->evaluate(PaymentRequest::findOrFail($result['payment_request_id']));
        }

        return $result;
    }

    /** Rattache le transfert et passe la demande en « détecté ». À appeler dans une transaction. */
    public function attribute(PaymentRequest $request, BlockchainTransfer $transfer, string $kind, ?string $by = null, ?string $reason = null): Payment
    {
        $payment = Payment::create([
            'payment_request_id' => $request->id,
            'blockchain_transfer_id' => $transfer->id,
            'amount' => (string) $transfer->amount,
            'attribution' => $kind,
            'attributed_by' => $by,
            'attribution_reason' => $reason,
        ]);

        $request->update(['amount_received' => (string) BigInteger::of($request->amount_received)->plus($transfer->amount)]);

        if (in_array($request->status, [PaymentStatus::Pending, PaymentStatus::Underpaid], true)) {
            $this->stateMachine->transition($request, PaymentStatus::Detected,
                "Transfert {$transfer->tx_hash} détecté ({$kind}).", $by ? 'admin' : 'system', $by);
        }

        return $payment;
    }

    /** Montant tronqué à 4 ou 2 décimales (plateformes d'échange qui arrondissent). */
    private function isTruncationOf(BigInteger $amount, string $expected): bool
    {
        $expected = BigInteger::of($expected);

        return $amount->isEqualTo($expected->minus($expected->mod(100)))
            || $amount->isEqualTo($expected->minus($expected->mod(10000)));
    }

    private function openCase(BlockchainTransfer $transfer, string $kind, Collection $candidates): array
    {
        $case = ReconciliationCase::create([
            'blockchain_transfer_id' => $transfer->id,
            'business_id' => $candidates->first()->business_id,
            'kind' => $kind,
            'candidate_payment_request_ids' => $candidates->pluck('id')->values()->all(),
            'status' => 'open',
        ]);

        return $this->result($kind, null, $case->id);
    }

    private function result(string $outcome, ?string $requestId = null, ?string $caseId = null): array
    {
        return ['outcome' => $outcome, 'payment_request_id' => $requestId, 'case_id' => $caseId];
    }
}
