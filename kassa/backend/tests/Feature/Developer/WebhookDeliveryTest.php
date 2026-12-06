<?php

use App\Domain\Wallet\TronAddress;
use App\Domain\Webhooks\WebhookEndpointService;
use App\Domain\Webhooks\WebhookSignature;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Events\InvoiceStatusChanged;
use App\Events\PaymentStatusChanged;
use App\Models\Invoice;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use App\Notifications\Platform\WebhookEndpointDisabled;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

require_once __DIR__.'/Helpers.php';

beforeEach(function () {
    [$this->user, $this->business, $this->wallet] = merchant();
    $this->service = app(WebhookEndpointService::class);
});

function devEndpoint($business, string $mode = 'test', array $events = ['payment.confirmed'], string $url = 'https://hooks.exemple.test/kassa'): array
{
    return app(WebhookEndpointService::class)->create($business, $mode, $url, $events);
}

it('envoie un webhook signé pour un paiement confirmé', function () {
    Http::fake(['*' => Http::response('ok', 200)]);
    [$endpoint, $secret] = devEndpoint($this->business);
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);

    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    Http::assertSent(function (ClientRequest $request) use ($secret, $payment) {
        $body = $request->body();
        $data = json_decode($body, true);

        return $request->url() === 'https://hooks.exemple.test/kassa'
            && $request->hasHeader('Kassa-Event-Id', $data['id'])
            && WebhookSignature::verify($body, $request->header('Kassa-Signature')[0], $secret)
            && $data['type'] === 'payment.confirmed'
            && $data['data']['object']['reference'] === $payment->reference
            && $data['data']['object']['amount_expected']['amount'] === '100.004200';
    });

    $delivery = WebhookDelivery::sole();
    expect($delivery->delivered_at)->not->toBeNull()->and($delivery->attempt)->toBe(1);
});

it('n\'envoie qu\'aux points de terminaison du même commerçant, du même mode et abonnés', function () {
    Http::fake(['*' => Http::response('ok', 200)]);
    devEndpoint($this->business, 'test', ['payment.confirmed'], 'https://a.exemple.test/hook');
    devEndpoint($this->business, 'live', ['payment.confirmed'], 'https://b.exemple.test/hook');
    devEndpoint($this->business, 'test', ['payment.expired'], 'https://c.exemple.test/hook');
    [$otherUser, $otherBusiness] = merchant(true, TronAddress::fromHex('41'.str_repeat('44', 20))->base58);
    devEndpoint($otherBusiness, 'test', ['payment.confirmed'], 'https://d.exemple.test/hook');

    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    Http::assertSentCount(1);
    Http::assertSent(fn (ClientRequest $r) => $r->url() === 'https://a.exemple.test/hook');
});

it('associe les transitions aux bons types d\'événements', function () {
    Http::fake(['*' => Http::response('ok', 200)]);
    devEndpoint($this->business, 'test', config('kassa_developer.webhooks.events'));
    $payment = devPaymentRequest($this->business, $this->wallet);

    PaymentStatusChanged::dispatch($payment, null, PaymentStatus::Pending);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Pending, PaymentStatus::Detected);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Detected, PaymentStatus::Confirming); // pas d'événement public
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Underpaid);

    expect(WebhookDelivery::orderBy('created_at')->pluck('event_type')->all())
        ->toBe(['payment.created', 'payment.detected', 'payment.underpaid']);
});

it('envoie les événements de facture aux points de terminaison live', function () {
    Http::fake(['*' => Http::response('ok', 200)]);
    devEndpoint($this->business, 'live', ['invoice.issued']);
    $invoice = Invoice::create([
        'business_id' => $this->business->id, 'number' => 'KSA-2026-000001', 'period_start' => '2026-10-01', 'period_end' => '2026-10-31',
        'status' => InvoiceStatus::Issued, 'subtotal' => '2000000', 'total' => '2000000', 'issued_at' => now(), 'due_at' => now()->addDays(14),
    ]);

    InvoiceStatusChanged::dispatch($invoice, InvoiceStatus::Draft, InvoiceStatus::Issued);

    Http::assertSent(fn (ClientRequest $r) => json_decode($r->body(), true)['data']['object']['number'] === 'KSA-2026-000001');
});

it('planifie les nouvelles tentatives avec un délai croissant', function () {
    $this->freezeSecond(); // les horodatages PostgreSQL sont à la seconde
    Http::fakeSequence()->push('erreur', 502)->push('erreur', 502)->push('ok', 200);
    devEndpoint($this->business);
    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);

    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);
    $delivery = WebhookDelivery::sole();
    expect($delivery->response_status)->toBe(502)
        ->and($delivery->attempt)->toBe(1)
        ->and((int) round(now()->diffInSeconds($delivery->next_attempt_at)))->toBe(60);

    $this->travel(61)->seconds();
    $this->artisan('kassa:webhooks:dispatch-due')->assertSuccessful();
    $delivery->refresh();
    expect($delivery->attempt)->toBe(2)
        ->and((int) round(now()->diffInSeconds($delivery->next_attempt_at)))->toBe(300);

    // Succès : le compteur d'échecs du point de terminaison est remis à zéro.
    $this->travel(301)->seconds();
    $this->artisan('kassa:webhooks:dispatch-due')->assertSuccessful();
    expect($delivery->refresh()->delivered_at)->not->toBeNull()
        ->and(WebhookEndpoint::sole()->consecutive_failures)->toBe(0);
});

it('désactive un point de terminaison après 72 h d\'échecs et prévient le commerçant', function () {
    Notification::fake();
    Http::fake(['*' => Http::response('down', 500)]);
    [$endpoint] = devEndpoint($this->business);
    $endpoint->forceFill(['first_failure_at' => now()->subHours(73), 'consecutive_failures' => 6])->save();

    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    expect($endpoint->refresh()->status)->toBe('disabled');
    Notification::assertSentTo($this->user, WebhookEndpointDisabled::class);
});

it('refuse les destinations sur un réseau privé quand la protection SSRF est active', function () {
    config(['kassa_developer.webhooks.block_private_networks' => true]);

    expect(fn () => devEndpoint($this->business, 'test', ['payment.confirmed'], 'https://127.0.0.1/hook'))
        ->toThrow(ValidationException::class);
    expect(fn () => devEndpoint($this->business, 'test', ['payment.confirmed'], 'https://169.254.169.254/latest'))
        ->toThrow(ValidationException::class);

    // Un point de terminaison enregistré avant l'activation est bloqué à l'envoi.
    config(['kassa_developer.webhooks.block_private_networks' => false]);
    devEndpoint($this->business, 'test', ['payment.confirmed'], 'https://10.0.0.5/hook');
    config(['kassa_developer.webhooks.block_private_networks' => true]);
    Http::fake();

    $payment = devPaymentRequest($this->business, $this->wallet, 'test', PaymentStatus::Confirmed);
    PaymentStatusChanged::dispatch($payment, PaymentStatus::Confirming, PaymentStatus::Confirmed);

    Http::assertNothingSent();
    expect(WebhookDelivery::sole()->response_excerpt)->toContain('refusé');
});

it('refuse HTTP en mode live et hors local', function () {
    $this->actingAs($this->user, 'sanctum');

    $this->postJson('/api/dashboard/webhook-endpoints', ['url' => 'http://exemple.com/h', 'events' => ['payment.confirmed']])
        ->assertStatus(422)->assertJsonValidationErrors('url');
    $this->postJson('/api/dashboard/webhook-endpoints', ['url' => 'http://localhost:3000/h', 'events' => ['payment.confirmed'], 'mode' => 'live'])
        ->assertStatus(422)->assertJsonValidationErrors('url');
    $this->postJson('/api/dashboard/webhook-endpoints', ['url' => 'http://localhost:3000/h', 'events' => ['payment.confirmed'], 'mode' => 'test'])
        ->assertCreated();
});

it('gère les points de terminaison via l\'API v1 dans le mode de la clé', function () {
    [, $plain] = devApiKey($this->business, $this->user, 'test', ['webhooks:read', 'webhooks:write']);

    $created = $this->postJson('/api/v1/webhook-endpoints', ['url' => 'https://h.exemple.test/k', 'events' => ['payment.confirmed'], 'mode' => 'live'], devBearer($plain))
        ->assertCreated()->assertJsonPath('data.mode', 'test');
    expect($created->json('secret'))->toStartWith('whsec_');

    $this->getJson('/api/v1/webhook-endpoints', devBearer($plain))->assertOk()->assertJsonCount(1, 'data')
        ->assertJsonMissingPath('data.0.secret');

    $id = $created->json('data.id');
    $this->deleteJson("/api/v1/webhook-endpoints/{$id}", [], devBearer($plain))->assertOk()->assertJsonPath('data.status', 'disabled');

    // Une clé live ne voit pas les points de terminaison de test.
    [, $live] = devApiKey($this->business, $this->user, 'live', ['webhooks:read']);
    $this->getJson('/api/v1/webhook-endpoints', devBearer($live))->assertOk()->assertJsonCount(0, 'data');
});

it('envoie un événement de test et permet de relancer une livraison', function () {
    $this->actingAs($this->user, 'sanctum');
    Http::fakeSequence()->push('nope', 503)->push('ok', 200);
    [$endpoint] = devEndpoint($this->business);

    $this->postJson("/api/dashboard/webhook-endpoints/{$endpoint->id}/test")->assertStatus(202);
    $delivery = WebhookDelivery::sole();
    expect($delivery->event_type)->toBe('webhook.ping')->and($delivery->delivered_at)->toBeNull();

    $this->postJson("/api/dashboard/webhook-deliveries/{$delivery->id}/retry")->assertStatus(202);
    expect($delivery->refresh()->delivered_at)->not->toBeNull();

    $this->getJson("/api/dashboard/webhook-endpoints/{$endpoint->id}/deliveries")->assertOk()->assertJsonPath('data.0.status', 'delivered');
});

it('stocke le secret chiffré et ne le renvoie pas', function () {
    [$endpoint, $secret] = devEndpoint($this->business);

    expect(DB::table('webhook_endpoints')->value('secret'))->not->toBe($secret)
        ->and($endpoint->refresh()->secret)->toBe($secret)
        ->and($endpoint->toArray())->not->toHaveKey('secret');
});
