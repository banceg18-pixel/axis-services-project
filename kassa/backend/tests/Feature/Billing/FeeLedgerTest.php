<?php

require_once __DIR__.'/Helpers.php';

use App\Domain\Fees\FeeLedger;
use App\Domain\Fees\FeeRuleService;
use App\Domain\Payment\Events\UnderpaidAccepted;
use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Listeners\Billing\RecordFeeOnPaymentConfirmed;
use App\Models\AuditLog;
use App\Models\FeeLedgerEntry;
use App\Models\FeeRule;
use Brick\Math\BigInteger;

beforeEach(function () {
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => now()->subYear()]);
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->user = $this->user->fresh();
});

it('enregistre une commission à la confirmation, une seule fois même si l\'événement arrive deux fois', function () {
    $payment = confirmedPayment($this->business, $this->wallet, '100000000');

    event(new PaymentStatusChanged($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed));
    event(new PaymentStatusChanged($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed));
    app(RecordFeeOnPaymentConfirmed::class)->handle(new PaymentStatusChanged($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed));

    $entries = FeeLedgerEntry::where('payment_request_id', $payment->id)->get();
    expect($entries)->toHaveCount(1)
        ->and($entries->first()->amount)->toBe('2000000')
        ->and($entries->first()->base_amount)->toBe('100000000')
        ->and($entries->first()->mode)->toBe('live');
});

it('ignore les statuts non facturables', function () {
    $payment = confirmedPayment($this->business, $this->wallet, '100000000', ['status' => PaymentStatus::Detected]);
    app(RecordFeeOnPaymentConfirmed::class)->handle(new PaymentStatusChanged($payment, PaymentStatus::Pending, PaymentStatus::Detected));

    expect(FeeLedgerEntry::count())->toBe(0);
});

it('facture un paiement excédentaire sur le montant demandé', function () {
    $payment = confirmedPayment($this->business, $this->wallet, '50000000', ['status' => PaymentStatus::Overpaid, 'amount_received' => '80000000']);
    app(RecordFeeOnPaymentConfirmed::class)->handle(new PaymentStatusChanged($payment, PaymentStatus::Confirming, PaymentStatus::Overpaid));

    expect(FeeLedgerEntry::first()->base_amount)->toBe('50000000');
});

it('facture un montant insuffisant accepté sur le montant reçu', function () {
    $payment = confirmedPayment($this->business, $this->wallet, '100000000', ['status' => PaymentStatus::Underpaid, 'amount_received' => '60000000']);
    event(new UnderpaidAccepted($payment));

    expect(FeeLedgerEntry::first())->base_amount->toBe('60000000')->amount->toBe('1200000');
});

it('n\'applique pas rétroactivement un changement de taux', function () {
    $before = confirmedPayment($this->business, $this->wallet, '100000000', ['confirmed_at' => now()->subDay()]);
    app(FeeLedger::class)->recordFee($before);

    app(FeeRuleService::class)->create(['scope' => 'default', 'rate_bps' => 500], now(), 'Nouveau tarif validé', staff());

    $after = confirmedPayment($this->business, $this->wallet, '100000000', ['confirmed_at' => now()->addMinute()]);
    app(FeeLedger::class)->recordFee($after);

    expect(FeeLedgerEntry::where('payment_request_id', $before->id)->value('amount'))->toBe('2000000')
        ->and(FeeLedgerEntry::where('payment_request_id', $after->id)->value('amount'))->toBe('5000000')
        ->and(FeeRule::where('rate_bps', 200)->first()->valid_to)->not->toBeNull()
        ->and(AuditLog::where('action', 'fee_rule.created')->exists())->toBeTrue();
});

it('refuse une règle prenant effet dans le passé', function () {
    app(FeeRuleService::class)->create(['scope' => 'default', 'rate_bps' => 500], now()->subDay(), 'Rétroactif', staff());
})->throws(InvalidArgumentException::class);

it('contre-passe une commission sans la modifier, avec audit, une seule fois', function () {
    $payment = confirmedPayment($this->business, $this->wallet, '100000000');
    $fee = app(FeeLedger::class)->recordFee($payment);
    $admin = staff('finance');

    $reversal = app(FeeLedger::class)->reverse($fee, 'Paiement remboursé hors plateforme', $admin);

    expect($reversal->amount)->toBe('-2000000')
        ->and($reversal->reverses_entry_id)->toBe($fee->id)
        ->and($fee->fresh()->amount)->toBe('2000000')
        ->and(AuditLog::where('action', 'fee_entry.reversed')->where('subject_id', $fee->id)->value('reason'))->toBe('Paiement remboursé hors plateforme');

    app(FeeLedger::class)->reverse($fee, 'Deuxième fois', $admin);
})->throws(InvalidArgumentException::class, 'déjà été contre-passée');

it('exige un motif pour un ajustement', function () {
    app(FeeLedger::class)->adjust($this->business, BigInteger::of(-1000000), '  ', staff());
})->throws(InvalidArgumentException::class);
