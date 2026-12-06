<?php

use App\Domain\Developer\ApiException;
use App\Domain\Payment\Exceptions\InvalidPaymentTransition;
use App\Domain\Payment\PaymentRequestService;
use App\Domain\Payment\PaymentStateMachine;
use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Models\IdempotencyKey;
use App\Models\PaymentRequest;
use Brick\Math\BigInteger;
use Illuminate\Support\Facades\Event;

require_once __DIR__.'/helpers.php';

it('crée une demande en attente avec un montant unique et l\'historique de création', function () {
    [, $business] = merchant();
    $request = payCreate($business, '100.5', extra: ['merchant_order_ref' => 'CMD-1', 'expires_in_minutes' => 30]);

    $suffix = BigInteger::of($request->amount_expected)->minus($request->amount_requested);
    expect($request->status)->toBe(PaymentStatus::Pending)
        ->and($request->amount_requested)->toBe('100500000')
        ->and($request->reference)->toMatch('/^[0-9A-Za-z]{22}$/')
        ->and($suffix->isGreaterThanOrEqualTo(100))->toBeTrue()
        ->and($suffix->isLessThanOrEqualTo(99900))->toBeTrue()
        ->and($suffix->mod(100)->isZero())->toBeTrue()
        ->and($request->grace_until->diffInHours($request->expires_at, true))->toEqual(72)
        ->and($request->statusHistories()->orderBy('created_at')->pluck('to_status')->all())->toBe(['created', 'pending']);
});

it('attribue des montants attendus distincts aux demandes simultanées de même montant', function () {
    [, $business] = merchant();
    $amounts = collect(range(1, 25))->map(fn () => payCreate($business, '50')->amount_expected);

    expect($amounts->unique())->toHaveCount(25);
});

it('refuse explicitement quand tous les montants uniques sont pris', function () {
    config(['kassa.payments.unique_amount_step_units' => 100, 'kassa.payments.unique_amount_max_units' => 200]);
    [, $business] = merchant();
    payCreate($business, '10');
    payCreate($business, '10');

    expect(fn () => payCreate($business, '10'))->toThrow(ApiException::class, 'Trop de demandes actives');
});

it('rend la même demande pour la même clé d\'idempotence', function () {
    [, $business] = merchant();
    $key = IdempotencyKey::create(['business_id' => $business->id, 'key' => 'k-1', 'request_hash' => str_repeat('a', 64)]);
    $service = app(PaymentRequestService::class);

    $first = $service->create($business, 'test', ['amount' => '10'], 'api', $key->id);
    $second = $service->create($business, 'test', ['amount' => '10'], 'api', $key->id);

    expect($second->id)->toBe($first->id)->and(PaymentRequest::count())->toBe(1);
});

it('bloque la création pour un compte suspendu', function () {
    [, $business] = merchant();
    $business->update(['status' => 'suspended']);

    expect(fn () => payCreate($business))->toThrow(ApiException::class, 'Compte suspendu');
});

it('exige une adresse principale', function () {
    [, $business] = merchant(wallet: false);

    expect(fn () => payCreate($business))->toThrow(ApiException::class, 'adresse de réception');
});

it('refuse le mode live sans fournisseur blockchain configuré', function () {
    [, $business] = merchant();
    config(['kassa.tron.provider' => 'null']);

    expect(fn () => payCreate($business, mode: 'live'))->toThrow(ApiException::class, 'Surveillance blockchain non configurée');
});

it('refuse le mode live avec une adresse non vérifiée ou en délai de sécurité', function () {
    config(['kassa.tron.provider' => 'trongrid', 'kassa.tron.usdt_contract' => payRandomAddress()->base58]);
    [, $business, $wallet] = merchant();

    $wallet->update(['usable_from' => now()->addHours(10)]);
    expect(fn () => payCreate($business, mode: 'live'))->toThrow(ApiException::class, 'utilisable en production');

    $wallet->update(['verification_status' => 'unverified', 'usable_from' => null]);
    expect(fn () => payCreate($business, mode: 'live'))->toThrow(ApiException::class, 'Vérifiez le contrôle');

    $wallet->update(['verification_status' => 'verified']);
    expect(payCreate($business, mode: 'live')->mode)->toBe('live');
});

it('accepte une adresse non vérifiée en mode test', function () {
    [, $business, $wallet] = merchant();
    $wallet->update(['verification_status' => 'unverified']);

    expect(payCreate($business)->status)->toBe(PaymentStatus::Pending);
});

it('refuse les montants nuls ou supérieurs au plafond', function (string $amount) {
    [, $business] = merchant();

    expect(fn () => payCreate($business, $amount))->toThrow(ApiException::class);
})->with(['0', '0.000000', '1000000.000001', '-5', '1.1234567']);

it('émet un événement par transition à la création', function () {
    Event::fake([PaymentStatusChanged::class]);
    [, $business] = merchant();
    payCreate($business);

    Event::assertDispatchedTimes(PaymentStatusChanged::class, 2);
    Event::assertDispatched(PaymentStatusChanged::class, fn ($e) => $e->from === null && $e->to === PaymentStatus::Created);
    Event::assertDispatched(PaymentStatusChanged::class, fn ($e) => $e->from === PaymentStatus::Created && $e->to === PaymentStatus::Pending);
});

it('refuse les transitions hors du graphe', function () {
    [, $business] = merchant();
    $request = payCreate($business);

    expect(fn () => app(PaymentStateMachine::class)->transition($request, PaymentStatus::Confirmed, 'test'))
        ->toThrow(InvalidPaymentTransition::class);
    expect($request->fresh()->status)->toBe(PaymentStatus::Pending);
});
