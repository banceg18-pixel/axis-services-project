<?php

require_once __DIR__.'/Helpers.php';

use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Fees\FeeLedger;
use App\Domain\Platform\PlatformSettings;
use App\Enums\InvoiceStatus;
use App\Events\InvoiceStatusChanged;
use App\Jobs\Billing\GenerateInvoices;
use App\Models\FeeLedgerEntry;
use App\Models\FeeRule;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Event;

beforeEach(function () {
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => '2020-01-01']);
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->user = $this->user->fresh();
    $this->september = [CarbonImmutable::parse('2026-09-01'), CarbonImmutable::parse('2026-09-30')];
});

function feeOn(string $date, string $requested = '100000000', string $mode = 'live'): FeeLedgerEntry
{
    $test = test();
    $entry = app(FeeLedger::class)->recordFee(confirmedPayment($test->business, $test->wallet, $requested, ['mode' => $mode, 'confirmed_at' => $date]));
    $entry->forceFill(['created_at' => $date])->save();

    return $entry;
}

it('émet une facture idempotente pour la période, avec numéro séquentiel et échéance', function () {
    Event::fake([InvoiceStatusChanged::class]);
    $this->travelTo('2026-10-02 09:00');
    feeOn('2026-09-10');
    feeOn('2026-09-20', '50000000');
    feeOn('2026-10-01'); // période suivante : non facturée

    $generator = app(InvoiceGenerator::class);
    $first = $generator->generateFor($this->business, ...$this->september);
    $second = $generator->generateFor($this->business, ...$this->september);

    expect($second->id)->toBe($first->id)
        ->and(Invoice::count())->toBe(1)
        ->and($first->number)->toBe('KSA-2026-000001')
        ->and($first->status)->toBe(InvoiceStatus::Issued)
        ->and($first->total)->toBe('3000000')
        ->and($first->due_at->toDateString())->toBe('2026-10-16')
        ->and(InvoiceItem::count())->toBe(2)
        ->and(FeeLedgerEntry::whereNull('invoice_id')->count())->toBe(1);
    Event::assertDispatchedTimes(InvoiceStatusChanged::class, 1);
});

it('ne facture jamais deux fois une même écriture et reporte les écritures non facturées', function () {
    $this->travelTo('2026-11-02 09:00');
    feeOn('2026-09-10');
    $generator = app(InvoiceGenerator::class);
    $generator->generateFor($this->business, ...$this->september);
    feeOn('2026-10-05');

    $october = $generator->generateFor($this->business, CarbonImmutable::parse('2026-10-01'), CarbonImmutable::parse('2026-10-31'));

    expect($october->total)->toBe('2000000')
        ->and($october->number)->toBe('KSA-2026-000002')
        ->and(InvoiceItem::count())->toBe(2)
        ->and(InvoiceItem::distinct()->count('fee_ledger_entry_id'))->toBe(2);
});

it('reporte sous le minimum de facturation', function () {
    $this->travelTo('2026-11-02 09:00');
    billingPolicy(['minimum_units' => '5000000']);
    feeOn('2026-09-10'); // 2 USDT < 5 USDT

    expect(app(InvoiceGenerator::class)->generateFor($this->business, ...$this->september))->toBeNull();

    feeOn('2026-10-10', '200000000'); // + 4 USDT → 6 USDT, reporté inclus
    $invoice = app(InvoiceGenerator::class)->generateFor($this->business, CarbonImmutable::parse('2026-10-01'), CarbonImmutable::parse('2026-10-31'));

    expect($invoice->total)->toBe('6000000')->and($invoice->items()->count())->toBe(2);
});

it('intègre ajustements et contre-passations dans le total', function () {
    $this->travelTo('2026-10-02 09:00');
    $fee = feeOn('2026-09-10');
    app(FeeLedger::class)->reverse($fee, 'Remboursement hors plateforme', staff())->forceFill(['created_at' => '2026-09-11'])->save();
    app(FeeLedger::class)->adjust($this->business, BigInteger::of(1500000), 'Frais de support', staff())->forceFill(['created_at' => '2026-09-12'])->save();

    $invoice = app(InvoiceGenerator::class)->generateFor($this->business, ...$this->september);

    expect($invoice->subtotal)->toBe('2000000')->and($invoice->adjustments)->toBe('-500000')->and($invoice->total)->toBe('1500000');
});

it('sépare les factures de test et de production', function () {
    $this->travelTo('2026-10-02 09:00');
    feeOn('2026-09-10', '100000000', 'test');

    expect(app(InvoiceGenerator::class)->generateFor($this->business, ...$this->september))->toBeNull();

    $test = app(InvoiceGenerator::class)->generateFor($this->business, ...[...$this->september, 'test']);
    expect($test->mode)->toBe('test')->and($test->number)->toBe('KSA-TEST-2026-000001');
});

it('génère les factures de la dernière période close via le job quotidien', function () {
    $this->travelTo('2026-10-02 09:00');
    feeOn('2026-09-10');

    (new GenerateInvoices)->handle(app(InvoiceGenerator::class), app(PlatformSettings::class));
    (new GenerateInvoices)->handle(app(InvoiceGenerator::class), app(PlatformSettings::class));

    expect(Invoice::count())->toBe(1)
        ->and(Invoice::first()->period_start->toDateString())->toBe('2026-09-01');
});
