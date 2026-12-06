<?php

require_once __DIR__.'/Helpers.php';

use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Developer\ApiKeyService;
use App\Domain\Fees\FeeLedger;
use App\Models\AuditLog;
use App\Models\FeeLedgerEntry;
use App\Models\FeeRule;
use App\Models\Invoice;
use Carbon\CarbonImmutable;

beforeEach(function () {
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => '2020-01-01']);
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->user = $this->user->fresh();
    $this->travelTo('2026-10-02 09:00');
    $this->fee = app(FeeLedger::class)->recordFee(confirmedPayment($this->business, $this->wallet, '100000000', ['confirmed_at' => '2026-09-05', 'merchant_order_ref' => 'WC-1001']));
    $this->fee->forceFill(['created_at' => '2026-09-05'])->save();
    $this->invoice = app(InvoiceGenerator::class)->generateFor($this->business, CarbonImmutable::parse('2026-09-01'), CarbonImmutable::parse('2026-09-30'));
});

it('présente la synthèse des commissions en distinguant on-chain et comptable', function () {
    $this->actingAs($this->user)->getJson('/api/dashboard/fees/summary', LIVE)
        ->assertOk()
        ->assertJsonPath('data.rate.rate_bps', 200)
        ->assertJsonPath('data.ledger.invoiced.amount', '2.000000')
        ->assertJsonPath('data.ledger.outstanding.amount_units', '2000000')
        ->assertJsonPath('data.ledger.credit.amount_units', '0')
        ->assertJsonPath('data.next_due.number', $this->invoice->number)
        ->assertJsonStructure(['data' => ['onchain' => ['confirmed_payments_count', 'confirmed_received'], 'current_period']]);
});

it('liste les écritures et le détail d\'une facture avec la référence du paiement', function () {
    $this->actingAs($this->user)->getJson('/api/dashboard/fees/entries?invoiced=1', LIVE)
        ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.payment_request.merchant_order_ref', 'WC-1001');

    $this->actingAs($this->user)->getJson("/api/dashboard/invoices/{$this->invoice->id}", LIVE)
        ->assertOk()
        ->assertJsonPath('data.number', $this->invoice->number)
        ->assertJsonPath('data.items.0.payment_request.merchant_order_ref', 'WC-1001')
        ->assertJsonPath('data.items.0.rate_bps', 200);

    $csv = $this->actingAs($this->user)->get("/api/dashboard/invoices/{$this->invoice->id}/export", LIVE)->assertOk()->streamedContent();
    expect($csv)->toContain('WC-1001')->toContain('2.000000');
});

it('sépare les données de test et de production', function () {
    $this->actingAs($this->user)->getJson('/api/dashboard/invoices')->assertOk()->assertJsonCount(0, 'data');
    $this->actingAs($this->user)->getJson("/api/dashboard/invoices/{$this->invoice->id}")->assertNotFound();
});

it('interdit l\'accès aux factures et règlements d\'un autre commerçant', function () {
    [$intruder] = merchant(false);

    $this->actingAs($intruder->fresh())->getJson("/api/dashboard/invoices/{$this->invoice->id}", LIVE)->assertNotFound();
    $this->actingAs($intruder->fresh())->get("/api/dashboard/invoices/{$this->invoice->id}/export", LIVE)->assertNotFound();
    $this->actingAs($intruder->fresh())->getJson('/api/dashboard/fees/entries', LIVE)->assertOk()->assertJsonCount(0, 'data');
});

it('exige une authentification', function () {
    $this->getJson('/api/dashboard/fees/summary')->assertUnauthorized();
});

it('donne les instructions de règlement avec le montant dû', function () {
    configureCollectionAddress();

    $this->actingAs($this->user)->getJson('/api/dashboard/settlements/instructions', LIVE)
        ->assertOk()
        ->assertJsonPath('data.configured', true)
        ->assertJsonPath('data.address', kassaCollectionAddress())
        ->assertJsonPath('data.amount_due.amount_units', '2000000');
});

it('expose les factures via l\'API v1 avec le bon scope', function () {
    [, $live] = app(ApiKeyService::class)->create($this->business, $this->user, 'Compta', 'live', ['invoices:read']);
    [, $noScope] = app(ApiKeyService::class)->create($this->business, $this->user, 'Paiements', 'live', ['payment_requests:read']);

    $this->getJson('/api/v1/invoices', ['Authorization' => "Bearer {$live}"])
        ->assertOk()->assertJsonPath('data.0.number', $this->invoice->number);
    $this->getJson('/api/v1/fees', ['Authorization' => "Bearer {$live}"])->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/v1/invoices', ['Authorization' => "Bearer {$noScope}"])->assertForbidden();
    $this->getJson('/api/v1/invoices')->assertUnauthorized();
});

it('réserve la console finance aux rôles autorisés', function () {
    $this->actingAs($this->user)->getJson('/api/admin/finance/summary')->assertForbidden();
    $this->actingAs(staff('support'))->postJson("/api/admin/invoices/{$this->invoice->id}/cancel", ['reason' => 'Erreur de facturation'])->assertForbidden();
    $this->actingAs(staff('support'))->getJson('/api/admin/finance/summary')->assertOk()
        ->assertJsonPath('data.invoiced.amount_units', '2000000')
        ->assertJsonPath('data.unpaid.amount_units', '2000000');
});

it('annule ou conteste une facture avec motif audité', function () {
    $admin = staff('finance');

    $this->actingAs($admin)->postJson("/api/admin/invoices/{$this->invoice->id}/dispute", [])->assertStatus(422);
    $this->actingAs($admin)->postJson("/api/admin/invoices/{$this->invoice->id}/dispute", ['reason' => 'Le commerçant conteste deux paiements'])
        ->assertOk()->assertJsonPath('data.status', 'disputed');
    $this->actingAs($admin)->postJson("/api/admin/invoices/{$this->invoice->id}/cancel", ['reason' => 'Facture émise par erreur'])
        ->assertOk()->assertJsonPath('data.status', 'cancelled');

    expect(AuditLog::where('action', 'invoice.status_changed')->where('subject_id', $this->invoice->id)->count())->toBe(2)
        ->and(FeeLedgerEntry::whereKey($this->fee->id)->value('invoice_id'))->toBe($this->invoice->id); // jamais refacturée
});

it('contre-passe une écriture et crée un ajustement signé via la console', function () {
    $admin = staff('finance');

    $this->actingAs($admin)->postJson("/api/admin/fee-entries/{$this->fee->id}/reverse", ['reason' => 'Remboursement client hors plateforme'])
        ->assertCreated()->assertJsonPath('data.amount.amount_units', '-2000000');
    $this->actingAs($admin)->postJson("/api/admin/businesses/{$this->business->id}/fee-adjustments", ['amount' => '-1.5', 'reason' => 'Geste commercial'])
        ->assertCreated()->assertJsonPath('data.amount.amount_units', '-1500000');
    $this->actingAs($admin)->postJson("/api/admin/businesses/{$this->business->id}/fee-adjustments", ['amount' => '0', 'reason' => 'Rien'])
        ->assertStatus(422);
});

it('modifie le taux, la politique et l\'adresse de réception avec les bonnes permissions', function () {
    $finance = staff('finance');
    $super = staff('super_admin');

    $this->actingAs($finance)->postJson('/api/admin/fee-rules', ['scope' => 'business', 'business_id' => $this->business->id, 'rate_bps' => 120, 'reason' => 'Tarif négocié'])
        ->assertCreated()->assertJsonPath('data.rate_bps', 120);
    $this->actingAs($finance)->postJson('/api/admin/fee-rules', ['scope' => 'default', 'rate_bps' => 120, 'valid_from' => '2020-01-01', 'reason' => 'Rétroactif'])
        ->assertStatus(422);

    $this->actingAs($finance)->putJson('/api/admin/billing-policy', [
        'cycle' => 'weekly', 'due_days' => 7, 'minimum' => '1', 'reminder_offsets_days' => [-1, 0, 2],
        'suspension_enabled' => true, 'suspension_after_days' => 10, 'reason' => 'Politique validée par la direction',
    ])->assertOk()->assertJsonPath('data.cycle', 'weekly')->assertJsonPath('data.minimum.amount_units', '1000000');

    $this->actingAs($finance)->putJson('/api/admin/settings/fee-collection-address', ['address' => kassaCollectionAddress(), 'reason' => 'Adresse validée'])->assertForbidden();
    $this->actingAs($super)->putJson('/api/admin/settings/fee-collection-address', ['address' => 'TNotAnAddress', 'reason' => 'Test invalide'])->assertStatus(422);
    $this->actingAs($super)->putJson('/api/admin/settings/fee-collection-address', ['address' => kassaCollectionAddress(), 'reason' => 'Adresse validée par la direction'])
        ->assertOk()->assertJsonPath('data.address', kassaCollectionAddress());

    expect(AuditLog::where('action', 'platform_setting.updated')->count())->toBe(2);
});

it('émet manuellement les factures d\'une période et exporte la comptabilité', function () {
    $admin = staff('finance');
    $this->travelTo('2026-11-02 09:00');
    app(FeeLedger::class)->recordFee(confirmedPayment($this->business, $this->wallet, '50000000', ['confirmed_at' => '2026-10-05']))
        ->forceFill(['created_at' => '2026-10-05'])->save();

    $this->actingAs($admin)->postJson('/api/admin/invoices/generate', ['period_start' => '2026-10-01', 'period_end' => '2026-10-31'])
        ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.total.amount_units', '1000000');
    $this->actingAs($admin)->postJson('/api/admin/invoices/generate', ['period_start' => '2026-10-01', 'period_end' => '2026-10-31'])
        ->assertOk()->assertJsonCount(0, 'data');

    expect(Invoice::count())->toBe(2)
        ->and($this->actingAs($admin)->get('/api/admin/finance/export')->assertOk()->streamedContent())->toContain($this->invoice->number);
});
