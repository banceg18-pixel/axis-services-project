<?php

require_once __DIR__.'/Helpers.php';

use App\Domain\Billing\DunningService;
use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Fees\FeeLedger;
use App\Enums\InvoiceStatus;
use App\Models\AuditLog;
use App\Models\FeeRule;
use App\Models\Invoice;
use App\Notifications\Billing\InvoiceReminderNotification;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => '2020-01-01']);
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->user = $this->user->fresh();
    $this->travelTo('2026-10-01 09:00');
    app(FeeLedger::class)->recordFee(confirmedPayment($this->business, $this->wallet, '100000000', ['confirmed_at' => '2026-09-05']))
        ->forceFill(['created_at' => '2026-09-05'])->save();
    $this->invoice = app(InvoiceGenerator::class)->generateFor($this->business, CarbonImmutable::parse('2026-09-01'), CarbonImmutable::parse('2026-09-30'));
    // échéance : 2026-10-15 09:00
});

it('relance avant échéance une seule fois par palier', function () {
    Notification::fake();
    $this->travelTo('2026-10-12 10:00'); // J-3

    app(DunningService::class)->run();
    app(DunningService::class)->run();

    Notification::assertSentToTimes($this->user, InvoiceReminderNotification::class, 1);
    expect($this->invoice->fresh()->status)->toBe(InvoiceStatus::Issued);
});

it('passe la facture en retard après l\'échéance et relance aux paliers suivants', function () {
    Notification::fake();
    $this->travelTo('2026-10-15 10:00'); // J0, échéance passée d'une heure
    $result = app(DunningService::class)->run();

    expect($result['overdue'])->toBe(1)->and($this->invoice->fresh()->status)->toBe(InvoiceStatus::Overdue);

    $this->travelTo('2026-10-18 10:00'); // J+3
    app(DunningService::class)->run();
    $this->travelTo('2026-10-19 10:00'); // pas de nouveau palier
    app(DunningService::class)->run();

    Notification::assertSentToTimes($this->user, InvoiceReminderNotification::class, 2);
});

it('ne suspend pas par défaut', function () {
    $this->travelTo('2026-11-30 10:00');
    app(DunningService::class)->run();

    expect($this->business->fresh()->status)->toBe('active');
});

it('suspend après le délai configuré puis réactive au solde complet, sans rien supprimer', function () {
    billingPolicy(['suspension_enabled' => true, 'suspension_after_days' => 15]);
    $this->travelTo('2026-10-31 10:00'); // J+16

    $result = app(DunningService::class)->run();
    $business = $this->business->fresh();

    expect($result['suspended'])->toBe(1)
        ->and($business->status)->toBe('suspended')
        ->and($business->suspended_reason)->toContain($this->invoice->number)
        ->and(AuditLog::where('action', 'business.suspended')->exists())->toBeTrue()
        ->and(Invoice::count())->toBe(1);

    configureCollectionAddress();
    $hash = str_repeat('9', 64);
    fakeVerifier()->results[$hash] = settlementTransfer($hash, $this->wallet->address, '2000000');
    $this->actingAs($this->user)->postJson('/api/dashboard/settlements', ['tx_hash' => $hash], LIVE)->assertStatus(202);

    expect($this->invoice->fresh()->status)->toBe(InvoiceStatus::Paid)
        ->and($this->business->fresh()->status)->toBe('active')
        ->and(AuditLog::where('action', 'business.reactivated')->exists())->toBeTrue();
});

it('ne lève pas une suspension posée pour une autre raison', function () {
    $this->business->update(['status' => 'suspended', 'suspended_reason' => 'Fraude suspectée']);
    configureCollectionAddress();
    $hash = str_repeat('8', 64);
    fakeVerifier()->results[$hash] = settlementTransfer($hash, $this->wallet->address, '2000000');
    $this->actingAs($this->user)->postJson('/api/dashboard/settlements', ['tx_hash' => $hash], LIVE)->assertStatus(202);

    expect($this->business->fresh()->status)->toBe('suspended');
});
