<?php

namespace App\Domain\Billing;

use App\Domain\Audit\AuditLogger;
use App\Models\Business;
use App\Models\Invoice;
use App\Models\InvoiceSettlement;
use App\Models\Settlement;
use Brick\Math\BigInteger;
use Illuminate\Support\Facades\DB;

/**
 * Imputation des règlements confirmés sur les factures ouvertes, de la plus ancienne à la plus récente.
 * Le reliquat non imputé d'un règlement est un crédit (trop-perçu), imputé sur les factures suivantes.
 */
final class CreditAllocator
{
    /** Préfixe des motifs de suspension posés par la facturation : seule celle-ci est levée automatiquement. */
    public const SUSPENSION_PREFIX = '[facturation] ';

    public function __construct(
        private readonly InvoiceStatusService $statuses,
        private readonly AuditLogger $audit,
    ) {}

    public function allocate(Business $business, string $mode): void
    {
        DB::transaction(function () use ($business, $mode) {
            Business::query()->whereKey($business->id)->lockForUpdate()->first();

            $settlements = Settlement::query()
                ->where('business_id', $business->id)->where('mode', $mode)->where('status', 'confirmed')
                ->oldest('verified_at')->oldest('id')->get();

            foreach ($settlements as $settlement) {
                $available = $settlement->unallocated();
                if (! $available->isPositive()) {
                    continue;
                }

                $invoices = Invoice::query()->open()
                    ->where('business_id', $business->id)->where('mode', $mode)
                    ->oldest('issued_at')->oldest('number')->lockForUpdate()->get();

                foreach ($invoices as $invoice) {
                    if (! $available->isPositive()) {
                        break;
                    }
                    $amount = BigInteger::min($available, $invoice->outstanding());
                    if (! $amount->isPositive()) {
                        continue;
                    }

                    $allocation = InvoiceSettlement::query()->firstOrNew(['invoice_id' => $invoice->id, 'settlement_id' => $settlement->id], ['amount_allocated' => '0']);
                    $allocation->amount_allocated = (string) BigInteger::of($allocation->amount_allocated)->plus($amount);
                    $allocation->save();

                    $invoice->update(['amount_paid' => (string) BigInteger::of($invoice->amount_paid)->plus($amount)]);
                    $this->statuses->syncWithPayments($invoice);
                    $available = $available->minus($amount);
                }
            }

            $this->liftBillingSuspension($business);
        });
    }

    /** Crédit disponible : part non imputée des règlements confirmés. */
    public function availableCredit(Business $business, string $mode): BigInteger
    {
        $received = Units::sum(Settlement::query()->where('business_id', $business->id)->where('mode', $mode)->where('status', 'confirmed'), 'amount');
        $allocated = Units::sum(InvoiceSettlement::query()->whereHas('settlement', fn ($q) => $q->where('business_id', $business->id)->where('mode', $mode)->where('status', 'confirmed')), 'amount_allocated');

        return $received->minus($allocated);
    }

    /** Réactivation automatique au solde complet d'une suspension posée par la facturation. */
    private function liftBillingSuspension(Business $business): void
    {
        $business->refresh();
        if ($business->status !== 'suspended' || ! str_starts_with((string) $business->suspended_reason, self::SUSPENSION_PREFIX)) {
            return;
        }
        if (Invoice::query()->open()->where('business_id', $business->id)->where('mode', 'live')->exists()) {
            return;
        }

        $business->update(['status' => 'active', 'suspended_reason' => null, 'suspended_at' => null]);
        $this->audit->record('business.reactivated', $business, 'Factures soldées : réactivation automatique.', ['status' => 'suspended'], ['status' => 'active'], $business->id, 'system');
    }
}
