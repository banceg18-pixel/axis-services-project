<?php

namespace App\Domain\Admin;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Models\Business;
use App\Models\Invoice;
use App\Models\PaymentRequest;
use App\Models\ReconciliationCase;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Support\Facades\DB;

/**
 * Indicateurs de la console d'administration, calculés depuis les données réelles (mode « live » pour les montants).
 * « Encaissé » = règlements confirmés par vérification on-chain, jamais des montants déclarés.
 */
final class PlatformOverview
{
    public function __construct(private readonly SystemHealth $health) {}

    public function build(): array
    {
        $merchants = Business::query()->selectRaw('count(*) as total')
            ->selectRaw("count(*) filter (where status = 'active') as active")
            ->selectRaw("count(*) filter (where status = 'suspended') as suspended")
            ->first();

        $confirmed = [PaymentStatus::Confirmed->value, PaymentStatus::Overpaid->value];
        $volume = (string) (PaymentRequest::where('mode', 'live')->whereIn('status', $confirmed)->sum('amount_received') ?: '0');

        $openInvoices = array_map(fn (InvoiceStatus $s) => $s->value, InvoiceStatus::open());
        $calculated = (string) (DB::table('fee_ledger_entries')->where('mode', 'live')->sum('amount') ?: '0');
        $invoiced = (string) (Invoice::whereNotIn('status', [InvoiceStatus::Draft->value, InvoiceStatus::Cancelled->value])->sum('total') ?: '0');
        $collected = (string) (DB::table('settlements')->where('mode', 'live')->where('status', 'confirmed')->sum('amount') ?: '0');
        $unpaid = (string) (Invoice::whereIn('status', $openInvoices)->sum(DB::raw('total - amount_paid')) ?: '0');
        $overdue = Invoice::where('status', InvoiceStatus::Overdue->value)->count();

        return [
            'merchants' => [
                'total' => (int) $merchants->total,
                'active' => (int) $merchants->active,
                'suspended' => (int) $merchants->suspended,
            ],
            'payment_requests' => [
                'total' => PaymentRequest::count(),
                'live' => PaymentRequest::where('mode', 'live')->count(),
                'confirmed_live' => PaymentRequest::where('mode', 'live')->whereIn('status', $confirmed)->count(),
            ],
            'confirmed_volume' => Usdt::json($this->int($volume)),
            'needs_attention' => [
                'review_required' => PaymentRequest::where('status', PaymentStatus::ReviewRequired->value)->count(),
                'open_reconciliation_cases' => ReconciliationCase::where('status', 'open')->count(),
                'settlements_to_review' => DB::table('settlements')->where('status', 'review_required')->count(),
            ],
            'fees' => [
                'calculated' => Usdt::json($this->int($calculated)),
                'invoiced' => Usdt::json($this->int($invoiced)),
                'collected' => Usdt::json($this->int($collected)),
                'unpaid' => Usdt::json($this->int($unpaid)),
                'overdue_invoices' => $overdue,
            ],
            'health' => $this->health->check(),
        ];
    }

    /** Les sommes NUMERIC reviennent sous forme de chaîne (éventuellement « 123.000000 ») : conversion exacte en entier. */
    private function int(string $value): BigInteger
    {
        return BigInteger::of(explode('.', $value)[0] ?: '0');
    }
}
