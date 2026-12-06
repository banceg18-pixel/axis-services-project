<?php

use App\Domain\Developer\ApiKeyService;
use App\Domain\Payment\Events\UnderpaidAccepted;
use App\Domain\Payment\PaymentRequestService;
use App\Domain\Payment\PaymentSimulator;
use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Http\Middleware\AuthenticateApiKey;
use App\Jobs\Payments\IngestTransfer;
use App\Models\AuditLog;
use App\Models\BlockchainEvent;
use App\Models\PaymentRequest;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Queue;

require_once __DIR__.'/helpers.php';

function payDashHeaders(string $mode = 'test'): array
{
    return ['X-Kassa-Mode' => $mode, 'Accept' => 'application/json'];
}

it('crée, liste et détaille une demande depuis le dashboard', function () {
    [$user] = merchant();
    $this->actingAs($user);

    $created = $this->postJson('/api/dashboard/payment-requests', ['amount' => '12.5', 'merchant_order_ref' => 'WC-42', 'description' => 'Tasse'], payDashHeaders())
        ->assertCreated()
        ->assertJsonPath('data.status', 'pending')
        ->assertJsonPath('data.amount_requested.amount', '12.500000')
        ->assertJsonPath('data.amount_requested.amount_units', '12500000')
        ->assertJsonPath('data.receiving_address', TEST_TRON_ADDRESS)
        ->json('data');

    expect($created['hosted_url'])->toEndWith('/pay/'.$created['reference']);

    $this->getJson('/api/dashboard/payment-requests?q=WC-42', payDashHeaders())->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/dashboard/payment-requests?status=confirmed', payDashHeaders())->assertOk()->assertJsonCount(0, 'data');
    $this->getJson('/api/dashboard/payment-requests/'.$created['id'], payDashHeaders())
        ->assertOk()
        ->assertJsonPath('data.status_history.1.to', 'pending')
        ->assertJsonPath('data.payments', []);
});

it('valide les entrées côté serveur', function (array $payload, string $field) {
    [$user] = merchant();
    $this->actingAs($user);

    $this->postJson('/api/dashboard/payment-requests', $payload, payDashHeaders())->assertUnprocessable()->assertJsonValidationErrors($field);
})->with([
    [['amount' => 12.5], 'amount'],
    [['amount' => 'abc'], 'amount'],
    [['amount' => '10', 'return_url' => 'javascript:alert(1)'], 'return_url'],
    [['amount' => '10', 'expires_in_minutes' => 1], 'expires_in_minutes'],
    [['amount' => '10', 'metadata' => ['a' => ['nested' => true]]], 'metadata'],
]);

it('isole les commerçants et les modes (404)', function () {
    [$user, $business] = merchant();
    [$other, $otherBusiness] = payOtherMerchant();
    $mine = payCreate($business);
    $theirs = payCreate($otherBusiness);
    $this->actingAs($user);

    $this->getJson('/api/dashboard/payment-requests/'.$theirs->id, payDashHeaders())->assertNotFound();
    $this->postJson('/api/dashboard/payment-requests/'.$theirs->id.'/cancel', [], payDashHeaders())->assertNotFound();
    $this->getJson('/api/dashboard/payment-requests/'.$mine->id, payDashHeaders('live'))->assertNotFound();
    $this->getJson('/api/dashboard/payment-requests', payDashHeaders())->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $mine->id);
});

it('annule une demande sans transfert, pas une demande payée', function () {
    [$user, $business] = merchant();
    $open = payCreate($business, '10');
    $paid = payCreate($business, '20');
    app(PaymentSimulator::class)->run($paid, 'exact');
    $this->actingAs($user);

    $this->postJson("/api/dashboard/payment-requests/{$open->id}/cancel", [], payDashHeaders())->assertOk()->assertJsonPath('data.status', 'cancelled');
    $this->postJson("/api/dashboard/payment-requests/{$paid->id}/cancel", [], payDashHeaders())->assertConflict()->assertJsonPath('error.code', 'not_cancellable');
});

it('simule un paiement en mode test uniquement', function () {
    [$user, $business] = merchant();
    $request = payCreate($business);
    $this->actingAs($user);

    $this->postJson("/api/dashboard/payment-requests/{$request->id}/simulate", ['scenario' => 'exact'], payDashHeaders())
        ->assertOk()
        ->assertJsonPath('simulated', true)
        ->assertJsonPath('payment_request.status', 'confirmed')
        ->assertJsonPath('payment_request.payments.0.transfer.is_simulated', true);

    config(['kassa.simulator_enabled' => false]);
    $this->postJson("/api/dashboard/payment-requests/{$request->id}/simulate", ['scenario' => 'exact'], payDashHeaders())->assertNotFound();
});

it('accepte un paiement insuffisant et le trace', function () {
    [$user, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'partial');
    $this->actingAs($user);
    Event::fake([UnderpaidAccepted::class]);

    $this->postJson("/api/dashboard/payment-requests/{$request->id}/accept-underpaid", [], payDashHeaders())
        ->assertOk()->assertJsonPath('data.status', 'underpaid');
    $this->postJson("/api/dashboard/payment-requests/{$request->id}/accept-underpaid", [], payDashHeaders())->assertConflict();

    Event::assertDispatchedTimes(UnderpaidAccepted::class, 1);
    expect(AuditLog::where('action', 'payment.underpaid_accepted')->count())->toBe(1);
});

it('exporte en CSV en neutralisant les formules', function () {
    [$user, $business] = merchant();
    payCreate($business, '10', extra: ['merchant_order_ref' => '=HYPERLINK("http://x")']);
    $this->actingAs($user);

    $csv = $this->get('/api/dashboard/payment-requests/export', payDashHeaders())->assertOk()->streamedContent();

    expect($csv)->toContain('reference;created_at;status')->toContain("'=HYPERLINK")->toContain('10.000000');
});

it('liste les transferts non attribués de ses adresses', function () {
    [$user, $business] = merchant();
    $request = payCreate($business);
    app(PaymentRequestService::class)->cancel($request, 'user', null);
    paySend($request, '3000000');
    $this->actingAs($user);

    $this->getJson('/api/dashboard/transfers/unattributed', payDashHeaders())->assertOk()->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.amount.amount', '3.000000');
});

it('expose une page publique sans données sensibles', function () {
    [, $business] = merchant();
    $business->update(['billing_email' => 'compta@secret.test', 'legal_name' => 'Secret SAS']);
    $request = payCreate($business, '10', extra: ['metadata' => ['customer_id' => 'c-77'], 'return_url' => 'https://shop.test/merci']);

    $json = $this->getJson('/api/public/pay/'.$request->reference)->assertOk()->json('data');

    expect($json)->toHaveKeys(['merchant_name', 'amount_expected', 'receiving_address', 'status', 'network', 'expires_at', 'is_test'])
        ->and($json['network'])->toBe('TRON (TRC-20)')
        ->and($json['return_url'])->toBeNull()
        ->and(json_encode($json))->not->toContain('c-77')->not->toContain('compta@')->not->toContain($business->id)->not->toContain($request->id);

    $this->getJson('/api/public/pay/'.str_repeat('A', 22))->assertNotFound();
    $this->getJson('/api/public/pay/../../etc')->assertNotFound();

    app(PaymentSimulator::class)->run($request, 'exact');
    $this->getJson('/api/public/pay/'.$request->reference)->assertJsonPath('data.status', 'confirmed')
        ->assertJsonPath('data.return_url', 'https://shop.test/merci');
});

it('refuse les notifications fournisseur falsifiées et ne fait que planifier une revérification', function () {
    Queue::fake();
    $body = json_encode(['tx_hash' => str_repeat('ab', 32), 'to_address' => TEST_TRON_ADDRESS]);

    $this->call('POST', '/api/provider-webhooks/tron', [], [], [], ['CONTENT_TYPE' => 'application/json'], $body)->assertNotFound();

    config(['kassa_payments.provider_webhook_secret' => 'whsec_test']);
    $this->call('POST', '/api/provider-webhooks/tron', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_KASSA_PROVIDER_SIGNATURE' => str_repeat('0', 64)], $body)
        ->assertUnauthorized();
    expect(BlockchainEvent::count())->toBe(0);
    Queue::assertNothingPushed();

    $sig = hash_hmac('sha256', $body, 'whsec_test');
    $this->call('POST', '/api/provider-webhooks/tron', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_KASSA_PROVIDER_SIGNATURE' => $sig], $body)->assertStatus(202);
    $this->call('POST', '/api/provider-webhooks/tron', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_KASSA_PROVIDER_SIGNATURE' => $sig], $body)
        ->assertStatus(202)->assertJsonPath('duplicate', true);
    Queue::assertPushed(IngestTransfer::class, 1);

    $bad = json_encode(['tx_hash' => 'nope']);
    $this->call('POST', '/api/provider-webhooks/tron', [], [], [], ['CONTENT_TYPE' => 'application/json', 'HTTP_X_KASSA_PROVIDER_SIGNATURE' => hash_hmac('sha256', $bad, 'whsec_test')], $bad)
        ->assertUnprocessable();
});

it('crée une demande via l\'API v1 avec idempotence', function () {
    [$user, $business] = merchant();
    [, $plain] = app(ApiKeyService::class)->create($business, $user, 'Boutique', 'test', ['payment_requests:write', 'payment_requests:read']);
    $headers = ['Authorization' => 'Bearer '.$plain, 'Idempotency-Key' => 'order-1'];

    $first = $this->postJson('/api/v1/payment-requests', ['amount' => '30'], $headers)->assertCreated()->json('data');
    $second = $this->postJson('/api/v1/payment-requests', ['amount' => '30'], $headers)->json('data');

    expect($second['id'])->toBe($first['id'])->and(PaymentRequest::count())->toBe(1)
        ->and($first['created_via'])->toBe('api');
    $this->getJson('/api/v1/payment-requests/'.$first['id'], ['Authorization' => 'Bearer '.$plain])->assertOk();
    $this->getJson('/api/v1/transactions', ['Authorization' => 'Bearer '.$plain])->assertForbidden();
})->skip(fn () => ! class_exists(AuthenticateApiKey::class), 'Middleware clé API absent.');

it('n\'émet aucun événement de statut pour une requête refusée', function () {
    [$user, $business] = merchant();
    $business->update(['status' => 'suspended']);
    $this->actingAs($user);
    Event::fake([PaymentStatusChanged::class]);

    $this->postJson('/api/dashboard/payment-requests', ['amount' => '10'], payDashHeaders())->assertForbidden()->assertJsonPath('error.code', 'account_suspended');
    Event::assertNotDispatched(PaymentStatusChanged::class);
    expect(PaymentRequest::where('status', PaymentStatus::Pending)->count())->toBe(0);
});
