<?php

require_once __DIR__.'/Helpers.php';

use App\Domain\Billing\CreditAllocator;
use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Billing\SettlementService;
use App\Domain\Fees\FeeLedger;
use App\Domain\Wallet\TronAddress;
use App\Enums\InvoiceStatus;
use App\Models\FeeRule;
use App\Models\Invoice;
use App\Models\PlatformSetting;
use App\Models\Settlement;
use Carbon\CarbonImmutable;

beforeEach(function () {
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => '2020-01-01']);
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->user = $this->user->fresh();
    $this->verifier = fakeVerifier();
    configureCollectionAddress();
    $this->travelTo('2026-10-02 09:00');
});

/** Facture de 2 USDT par paiement de 100 USDT, pour la période donnée. */
function invoiceFor(string $month, int $payments = 1): Invoice
{
    $test = test();
    $start = CarbonImmutable::parse("{$month}-01");
    for ($i = 0; $i < $payments; $i++) {
        app(FeeLedger::class)->recordFee(confirmedPayment($test->business, $test->wallet, '100000000', ['confirmed_at' => $start->addDays(2)]))
            ->forceFill(['created_at' => $start->addDays(2)])->save();
    }

    return app(InvoiceGenerator::class)->generateFor($test->business, $start, $start->endOfMonth());
}

function submitSettlement(string $hash): Settlement
{
    $test = test();
    $test->actingAs($test->user)->postJson('/api/dashboard/settlements', ['tx_hash' => $hash], LIVE)->assertStatus(202);

    return Settlement::where('submitted_tx_hash', $hash)->firstOrFail();
}

it('confirme un règlement complet vérifié on-chain depuis une adresse vérifiée', function () {
    $invoice = invoiceFor('2026-09');
    $hash = str_repeat('a', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, $this->wallet->address, '2000000');

    $settlement = submitSettlement($hash); // file synchrone en test : vérifié immédiatement

    expect($settlement->fresh()->status)->toBe('confirmed')
        ->and($invoice->fresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($invoice->fresh()->amount_paid)->toBe('2000000');
});

it('passe une facture en partiellement réglée', function () {
    $invoice = invoiceFor('2026-09', 2); // 4 USDT
    $hash = str_repeat('b', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, $this->wallet->address, '1500000');

    submitSettlement($hash);

    expect($invoice->fresh())->status->toBe(InvoiceStatus::PartiallyPaid)->amount_paid->toBe('1500000');
});

it('garde un trop-perçu en crédit et l\'impute sur la facture suivante', function () {
    $september = invoiceFor('2026-09');
    $hash = str_repeat('c', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, $this->wallet->address, '5000000');
    submitSettlement($hash);

    expect($september->fresh()->status)->toBe(InvoiceStatus::Paid)
        ->and((string) app(CreditAllocator::class)->availableCredit($this->business, 'live'))->toBe('3000000');

    $this->travelTo('2026-11-02 09:00');
    $october = invoiceFor('2026-10');

    expect($october->status)->toBe(InvoiceStatus::Paid)
        ->and($october->amount_paid)->toBe('2000000')
        ->and((string) app(CreditAllocator::class)->availableCredit($this->business, 'live'))->toBe('1000000');
});

it('impute les règlements sur la facture la plus ancienne d\'abord', function () {
    $september = invoiceFor('2026-09');
    $this->travelTo('2026-11-02 09:00');
    $october = invoiceFor('2026-10');
    $hash = str_repeat('d', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, $this->wallet->address, '3000000');

    submitSettlement($hash);

    expect($september->fresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($october->fresh())->status->toBe(InvoiceStatus::PartiallyPaid)->amount_paid->toBe('1000000');
});

it('met en contrôle manuel un règlement envoyé depuis une adresse non vérifiée, puis l\'approuve', function () {
    $invoice = invoiceFor('2026-09');
    $hash = str_repeat('e', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, TronAddress::fromHex('41'.str_repeat('77', 20))->base58, '2000000');

    $settlement = submitSettlement($hash);
    expect($settlement->fresh()->status)->toBe('review_required')
        ->and($invoice->fresh()->status)->toBe(InvoiceStatus::Issued);

    $this->actingAs(staff('finance'))->postJson("/api/admin/settlements/{$settlement->id}/approve", ['reason' => 'Envoi depuis la plateforme d\'échange du commerçant, confirmé par e-mail'])
        ->assertOk()->assertJsonPath('data.status', 'confirmed');
    expect($invoice->fresh()->status)->toBe(InvoiceStatus::Paid);
});

it('refuse un hash déjà soumis', function () {
    $hash = str_repeat('f', 64);
    $this->verifier->results[$hash] = settlementTransfer($hash, $this->wallet->address, '2000000');
    submitSettlement($hash);

    $this->actingAs($this->user)->postJson('/api/dashboard/settlements', ['tx_hash' => strtoupper($hash)], LIVE)
        ->assertStatus(422)->assertJsonValidationErrors('tx_hash');
});

it('ne confirme jamais un règlement quand le fournisseur est indisponible', function () {
    $invoice = invoiceFor('2026-09');
    $hash = str_repeat('1', 64);
    $this->verifier->results[$hash] = 'unavailable';

    $settlement = submitSettlement($hash);

    expect($settlement->fresh())->status->toBe('verifying')->verification_attempts->toBe(0)
        ->and($invoice->fresh()->status)->toBe(InvoiceStatus::Issued);
});

it('attend la finalité avant de confirmer', function () {
    $hash = str_repeat('2', 64);
    $transfer = settlementTransfer($hash, $this->wallet->address, '2000000', 'included');
    $this->verifier->results[$hash] = $transfer;
    $settlement = submitSettlement($hash);
    expect($settlement->fresh()->status)->toBe('verifying');

    $transfer->update(['finality' => 'solidified']);
    expect(app(SettlementService::class)->verify($settlement->fresh()))->toBe('confirmed');
});

it('rejette après le nombre maximal de tentatives si la transaction est introuvable', function () {
    config(['kassa_billing.settlements.max_verification_attempts' => 2]);
    $settlement = submitSettlement(str_repeat('3', 64));
    expect($settlement->fresh()->status)->toBe('verifying');

    app(SettlementService::class)->verify($settlement->fresh());

    expect($settlement->fresh())->status->toBe('rejected')->rejection_reason->not->toBeNull();
});

it('refuse qu\'un même transfert serve à deux règlements', function () {
    $hash = str_repeat('4', 64);
    $transfer = settlementTransfer($hash, $this->wallet->address, '2000000');
    $this->verifier->results[$hash] = $transfer;
    submitSettlement($hash);
    $other = str_repeat('5', 64);
    $this->verifier->results[$other] = $transfer; // fournisseur renvoyant le même transfert

    expect(submitSettlement($other)->fresh()->status)->toBe('rejected');
});

it('répond 409 si l\'adresse de réception de Kassa n\'est pas configurée', function () {
    PlatformSetting::query()->delete();

    $this->actingAs($this->user)->postJson('/api/dashboard/settlements', ['tx_hash' => str_repeat('6', 64)], LIVE)
        ->assertStatus(409)->assertJsonPath('message', 'Instructions de règlement non configurées. Contactez le support Kassa.');
    $this->actingAs($this->user)->getJson('/api/dashboard/settlements/instructions', LIVE)
        ->assertOk()->assertJsonPath('data.configured', false)->assertJsonPath('data.address', null);
    expect(Settlement::count())->toBe(0);
});
