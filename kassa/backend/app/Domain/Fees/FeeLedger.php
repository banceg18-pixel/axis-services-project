<?php

namespace App\Domain\Fees;

use App\Domain\Audit\AuditLogger;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\PaymentRequest;
use App\Models\User;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * Registre des commissions, en ajout seul : une écriture n'est jamais modifiée ni supprimée.
 * Les corrections passent par une contre-passation (reversal) ou un ajustement motivé.
 */
final class FeeLedger
{
    public function __construct(
        private readonly FeeRuleResolver $resolver,
        private readonly FeeCalculator $calculator,
        private readonly AuditLogger $audit,
    ) {}

    /**
     * Commission d'une demande de paiement. Idempotent : un second appel renvoie l'écriture existante
     * (garanti aussi par l'index unique fee_ledger_one_fee_per_payment).
     *
     * @param  'requested'|'received'  $basis  montant demandé (confirmé / excédentaire) ou reçu (insuffisant accepté)
     */
    public function recordFee(PaymentRequest $paymentRequest, string $basis = 'requested'): FeeLedgerEntry
    {
        if ($existing = $this->feeFor($paymentRequest)) {
            return $existing;
        }

        $business = Business::findOrFail($paymentRequest->business_id);
        $at = $paymentRequest->confirmed_at ?? now();
        $rule = $this->resolver->resolve($business, $at);
        $base = $basis === 'received' ? $paymentRequest->amount_received : $paymentRequest->amount_requested;

        try {
            // Transaction imbriquée = point de sauvegarde : un doublon concurrent n'interrompt pas l'appelant.
            return DB::transaction(fn () => FeeLedgerEntry::create([
                'business_id' => $business->id,
                'type' => 'fee',
                'payment_request_id' => $paymentRequest->id,
                'fee_rule_id' => $rule->id,
                'base_amount' => (string) Usdt::units($base),
                'rate_bps' => $rule->rate_bps,
                'amount' => (string) $this->calculator->calculate($rule, $base),
                'mode' => $paymentRequest->mode,
                'created_at' => now(),
            ]));
        } catch (UniqueConstraintViolationException) {
            return $this->feeFor($paymentRequest);
        }
    }

    public function reverse(FeeLedgerEntry $entry, string $reason, User $by): FeeLedgerEntry
    {
        if ($entry->type === 'reversal') {
            throw new InvalidArgumentException('Une contre-passation ne peut pas être contre-passée.');
        }

        return DB::transaction(function () use ($entry, $reason, $by) {
            FeeLedgerEntry::query()->whereKey($entry->id)->lockForUpdate()->first();
            if (FeeLedgerEntry::query()->where('reverses_entry_id', $entry->id)->exists()) {
                throw new InvalidArgumentException('Cette écriture a déjà été contre-passée.');
            }

            $reversal = FeeLedgerEntry::create([
                'business_id' => $entry->business_id,
                'type' => 'reversal',
                'payment_request_id' => null,
                'fee_rule_id' => $entry->fee_rule_id,
                'base_amount' => $entry->base_amount,
                'rate_bps' => $entry->rate_bps,
                'amount' => (string) Usdt::units($entry->amount)->negated(),
                'mode' => $entry->mode,
                'reverses_entry_id' => $entry->id,
                'reason' => $reason,
                'created_by' => $by->id,
                'created_at' => now(),
            ]);

            $this->audit->record('fee_entry.reversed', $entry, $reason, null, ['reversal_id' => $reversal->id, 'amount' => $reversal->amount], $entry->business_id);

            return $reversal;
        });
    }

    public function adjust(Business $business, BigInteger $amountUnits, string $reason, User $by, string $mode = 'live'): FeeLedgerEntry
    {
        if ($amountUnits->isZero()) {
            throw new InvalidArgumentException('Le montant d\'un ajustement ne peut pas être nul.');
        }
        if (trim($reason) === '') {
            throw new InvalidArgumentException('Un motif est obligatoire.');
        }

        return DB::transaction(function () use ($business, $amountUnits, $reason, $by, $mode) {
            $entry = FeeLedgerEntry::create([
                'business_id' => $business->id,
                'type' => 'adjustment',
                'base_amount' => '0',
                'amount' => (string) $amountUnits,
                'mode' => $mode,
                'reason' => $reason,
                'created_by' => $by->id,
                'created_at' => now(),
            ]);

            $this->audit->record('fee_entry.adjusted', $entry, $reason, null, ['amount' => (string) $amountUnits, 'mode' => $mode], $business->id);

            return $entry;
        });
    }

    private function feeFor(PaymentRequest $paymentRequest): ?FeeLedgerEntry
    {
        return FeeLedgerEntry::query()->where('payment_request_id', $paymentRequest->id)->where('type', 'fee')->first();
    }
}
