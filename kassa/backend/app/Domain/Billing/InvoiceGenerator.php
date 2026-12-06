<?php

namespace App\Domain\Billing;

use App\Domain\Platform\PlatformSettings;
use App\Enums\InvoiceStatus;
use App\Events\InvoiceStatusChanged;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use Brick\Math\BigInteger;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

/**
 * Émission des factures de commissions. Idempotent par (commerçant, mode, période) ;
 * chaque écriture du registre n'est facturée qu'une fois (invoice_items.fee_ledger_entry_id unique).
 * Les écritures non facturées des périodes antérieures (reportées) sont incluses.
 */
final class InvoiceGenerator
{
    public function __construct(
        private readonly PlatformSettings $settings,
        private readonly InvoiceNumberGenerator $numbers,
        private readonly CreditAllocator $credits,
    ) {}

    /** Retourne la facture de la période, ou null si rien à facturer / sous le minimum (écritures reportées). */
    public function generateFor(Business $business, CarbonInterface $periodStart, CarbonInterface $periodEnd, string $mode = 'live'): ?Invoice
    {
        $policy = $this->settings->billingPolicy();
        $start = $periodStart->copy()->startOfDay();
        $end = $periodEnd->copy()->startOfDay();

        $invoice = DB::transaction(function () use ($business, $start, $end, $mode, $policy) {
            // Sérialise la facturation d'un même commerçant.
            Business::query()->whereKey($business->id)->lockForUpdate()->first();

            $existing = Invoice::query()->where('business_id', $business->id)->where('mode', $mode)
                ->whereDate('period_start', $start)->whereDate('period_end', $end)->first();
            if ($existing) {
                return $existing;
            }

            $entries = FeeLedgerEntry::query()
                ->where('business_id', $business->id)->where('mode', $mode)->whereNull('invoice_id')
                ->where('created_at', '<', $end->copy()->addDay())
                ->orderBy('created_at')->orderBy('id')
                ->lockForUpdate()->get();

            if ($entries->isEmpty()) {
                return null;
            }

            $subtotal = BigInteger::zero();
            $adjustments = BigInteger::zero();
            foreach ($entries as $entry) {
                $entry->type === 'fee'
                    ? $subtotal = $subtotal->plus($entry->amount)
                    : $adjustments = $adjustments->plus($entry->amount);
            }
            $total = $subtotal->plus($adjustments);

            if ($total->isLessThan(BigInteger::max(BigInteger::one(), BigInteger::of($policy['minimum_units'])))) {
                return null; // reporté sur la période suivante
            }

            $issuedAt = now();
            $invoice = Invoice::create([
                'business_id' => $business->id,
                'mode' => $mode,
                'number' => $this->numbers->next($mode, (int) $issuedAt->format('Y')),
                'period_start' => $start->toDateString(),
                'period_end' => $end->toDateString(),
                'status' => InvoiceStatus::Issued,
                'subtotal' => (string) $subtotal,
                'adjustments' => (string) $adjustments,
                'total' => (string) $total,
                'amount_paid' => '0',
                'issued_at' => $issuedAt,
                'due_at' => $issuedAt->copy()->addDays($policy['due_days']),
            ]);

            foreach ($entries as $entry) {
                InvoiceItem::create(['invoice_id' => $invoice->id, 'fee_ledger_entry_id' => $entry->id, 'amount' => $entry->amount]);
            }
            FeeLedgerEntry::query()->whereIn('id', $entries->pluck('id'))->update(['invoice_id' => $invoice->id]);

            DB::afterCommit(fn () => InvoiceStatusChanged::dispatch($invoice, null, InvoiceStatus::Issued));

            return $invoice;
        });

        if ($invoice?->wasRecentlyCreated) {
            // Imputation des crédits existants (trop-perçus de règlements antérieurs).
            $this->credits->allocate($business, $mode);
            $invoice->refresh();
        }

        return $invoice;
    }
}
