<?php

namespace App\Domain\Billing;

use App\Domain\Fees\FeeRuleResolver;
use App\Domain\Platform\PlatformSettings;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\Invoice;
use App\Models\PaymentRequest;
use App\Models\Settlement;
use App\Support\Money\Usdt;

/**
 * Synthèse des commissions. Les montants « on-chain » sont constatés sur la blockchain
 * (paiements confirmés) ; les montants « comptables » viennent du registre interne de Kassa.
 */
final class BillingSummary
{
    public function __construct(
        private readonly FeeRuleResolver $resolver,
        private readonly PlatformSettings $settings,
        private readonly CreditAllocator $credits,
    ) {}

    public function forBusiness(Business $business, string $mode): array
    {
        $rule = $this->resolver->resolve($business, now());
        $period = BillingPeriod::containing(now(), $this->settings->billingPolicy()['cycle']);
        $entries = fn () => FeeLedgerEntry::query()->where('business_id', $business->id)->where('mode', $mode);
        $invoices = fn () => Invoice::query()->where('business_id', $business->id)->where('mode', $mode)->where('status', '!=', InvoiceStatus::Cancelled);

        $periodFees = $entries()->where('type', 'fee')->where('created_at', '>=', $period->start)->where('created_at', '<', $period->endExclusive());
        $confirmedInPeriod = PaymentRequest::query()->where('business_id', $business->id)->where('mode', $mode)
            ->whereIn('status', [PaymentStatus::Confirmed, PaymentStatus::Overpaid])
            ->where('confirmed_at', '>=', $period->start)->where('confirmed_at', '<', $period->endExclusive());

        $invoiced = Units::sum($invoices(), 'total');
        $paid = Units::sum($invoices(), 'amount_paid');
        $nextDue = Invoice::query()->open()->where('business_id', $business->id)->where('mode', $mode)->oldest('due_at')->first();

        return [
            'mode' => $mode,
            'rate' => [
                'rate_bps' => $rule->rate_bps,
                'fixed_fee' => Usdt::json($rule->fixed_fee_units),
                'min_fee' => Usdt::json($rule->min_fee_units),
                'scope' => $rule->scope,
                'is_demo_value' => $rule->isDemo(),
                'valid_from' => $rule->valid_from->toIso8601String(),
            ],
            'current_period' => ['start' => $period->start->toDateString(), 'end' => $period->end->toDateString()],
            'onchain' => [
                'confirmed_payments_count' => (clone $confirmedInPeriod)->count(),
                'confirmed_received' => Usdt::json(Units::sum($confirmedInPeriod, 'amount_received')),
            ],
            'ledger' => [
                'eligible_payments_count' => (clone $periodFees)->count(),
                'eligible_base' => Usdt::json(Units::sum(clone $periodFees, 'base_amount')),
                'period_fees' => Usdt::json(Units::sum($periodFees, 'amount')),
                'uninvoiced' => Usdt::json(Units::sum($entries()->whereNull('invoice_id'), 'amount')),
                'invoiced' => Usdt::json($invoiced),
                'paid' => Usdt::json($paid),
                'outstanding' => Usdt::json(Units::sum(Invoice::query()->open()->where('business_id', $business->id)->where('mode', $mode), 'total')
                    ->minus(Units::sum(Invoice::query()->open()->where('business_id', $business->id)->where('mode', $mode), 'amount_paid'))),
                'credit' => Usdt::json($this->credits->availableCredit($business, $mode)),
            ],
            'settlements_pending' => Settlement::query()->where('business_id', $business->id)->where('mode', $mode)
                ->whereIn('status', ['submitted', 'verifying', 'review_required'])->count(),
            'next_due' => $nextDue ? [
                'invoice_id' => $nextDue->id,
                'number' => $nextDue->number,
                'due_at' => $nextDue->due_at?->toIso8601String(),
                'outstanding' => Usdt::json($nextDue->outstanding()),
                'status' => $nextDue->status->value,
            ] : null,
        ];
    }

    /** Vue plateforme (administration), mode live uniquement. */
    public function platform(): array
    {
        $live = fn () => Invoice::query()->where('mode', 'live')->where('status', '!=', InvoiceStatus::Cancelled);
        $open = fn () => Invoice::query()->open()->where('mode', 'live');
        $overdue = fn () => Invoice::query()->where('mode', 'live')->where('status', InvoiceStatus::Overdue);

        return [
            'calculated' => Usdt::json(Units::sum(FeeLedgerEntry::query()->where('mode', 'live'), 'amount')),
            'uninvoiced' => Usdt::json(Units::sum(FeeLedgerEntry::query()->where('mode', 'live')->whereNull('invoice_id'), 'amount')),
            'invoiced' => Usdt::json(Units::sum($live(), 'total')),
            'collected' => Usdt::json(Units::sum(Settlement::query()->where('mode', 'live')->where('status', 'confirmed'), 'amount')),
            'allocated' => Usdt::json(Units::sum($live(), 'amount_paid')),
            'unpaid' => Usdt::json(Units::sum($open(), 'total')->minus(Units::sum($open(), 'amount_paid'))),
            'overdue' => [
                'count' => $overdue()->count(),
                'amount' => Usdt::json(Units::sum($overdue(), 'total')->minus(Units::sum($overdue(), 'amount_paid'))),
            ],
            'settlements_review_required' => Settlement::query()->where('mode', 'live')->where('status', 'review_required')->count(),
            'fee_collection_address_configured' => $this->settings->get(PlatformSettings::FEE_COLLECTION_ADDRESS) !== null,
        ];
    }
}
