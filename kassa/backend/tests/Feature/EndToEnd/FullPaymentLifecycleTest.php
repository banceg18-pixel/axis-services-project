<?php

use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Blockchain\ProviderRegistry;
use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\TronAddress;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Jobs\Payments\AdvanceFinality;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\PaymentRequest;
use App\Models\User;
use App\Models\WalletAddress;
use App\Models\WebhookDelivery;
use Brick\Math\BigInteger;
use Illuminate\Support\Facades\Http;

/*
| Parcours complet sans aucun module simulé hormis la blockchain (simulateur du mode test) :
| inscription → adresse → clé API → demande via l'API v1 (idempotente) → paiement simulé →
| confirmation → commission → webhook signé → facture → règlement vérifié on-chain → facture réglée.
*/

it('enchaîne demande, paiement, commission, webhook, facture et règlement', function () {
    Http::fake(['merchant.example/*' => Http::response(['ok' => true])]);

    // 1. Inscription du commerçant (crée l'entreprise) puis vérification de l'e-mail.
    $this->postJson('/api/auth/register', [
        'name' => 'Claire Test',
        'email' => 'claire@example.com',
        'password' => 'motdepasse-solide-2026',
        'password_confirmation' => 'motdepasse-solide-2026',
        'business_name' => 'Atelier Bout-en-bout',
        'terms' => true,
    ])->assertSuccessful();

    $user = User::where('email', 'claire@example.com')->firstOrFail();
    $user->markEmailAsVerified();
    $business = $user->currentBusiness();
    expect($business->name)->toBe('Atelier Bout-en-bout');

    $this->actingAs($user->fresh());
    $test = ['X-Kassa-Mode' => 'test'];

    // 2. Adresse de réception (en mode test, une adresse non vérifiée est acceptée).
    $wallet = $this->withHeaders($test)->postJson('/api/dashboard/wallets', [
        'address' => TEST_TRON_ADDRESS, 'label' => 'Principal',
    ])->assertCreated()->json('data');
    if (! $wallet['is_primary']) {
        $this->withHeaders($test)->postJson("/api/dashboard/wallets/{$wallet['id']}/primary", ['password' => 'motdepasse-solide-2026'])->assertSuccessful();
    }
    // Le commerçant prouve le contrôle de son adresse (précondition : un règlement n'auto-confirme
    // que depuis une adresse vérifiée ; sinon il passe en contrôle manuel, cf. SettlementService).
    WalletAddress::whereKey($wallet['id'])->update([
        'verification_status' => 'verified', 'verification_method' => 'signature',
        'verified_at' => now(), 'usable_from' => now()->subDay(),
    ]);

    // 3. Webhook du commerçant et clé API de test.
    $this->withHeaders($test)->postJson('/api/dashboard/webhook-endpoints', [
        'url' => 'https://merchant.example/hooks', 'events' => ['payment.confirmed'], 'mode' => 'test',
    ])->assertCreated();

    $secret = $this->withHeaders($test)->postJson('/api/dashboard/api-keys', [
        'name' => 'Boutique', 'mode' => 'test', 'scopes' => ['payment_requests:read', 'payment_requests:write'],
    ])->assertCreated()->json('secret');
    expect($secret)->toStartWith('kssa_test_');

    // 4. Demande via l'API v1 : la même clé d'idempotence ne crée qu'une demande.
    auth()->forgetGuards();
    $apiHeaders = ['Authorization' => "Bearer {$secret}", 'Idempotency-Key' => 'commande-42'];
    $payload = ['amount' => '100', 'merchant_order_ref' => 'CMD-42', 'description' => 'Commande 42'];
    $first = $this->withHeaders($apiHeaders)->postJson('/api/v1/payment-requests', $payload)->assertCreated();
    $second = $this->withHeaders($apiHeaders)->postJson('/api/v1/payment-requests', $payload)->assertCreated();
    expect($second->json('data.id'))->toBe($first->json('data.id'))
        ->and(PaymentRequest::count())->toBe(1);

    $request = PaymentRequest::firstOrFail();
    expect($request->status)->toBe(PaymentStatus::Pending)
        ->and($request->amount_requested)->toBe('100000000')
        ->and(BigInteger::of($request->amount_expected)->isGreaterThan(BigInteger::of($request->amount_requested)))->toBeTrue();

    // 5. Paiement exact simulé, puis finalité.
    $this->actingAs($user->fresh());
    $this->withHeaders($test)->postJson("/api/dashboard/payment-requests/{$request->id}/simulate", ['scenario' => 'exact'])->assertSuccessful();
    dispatch_sync(new AdvanceFinality);

    $request->refresh();
    expect($request->status)->toBe(PaymentStatus::Confirmed)
        ->and($request->amount_received)->toBe($request->amount_expected);

    // La page publique reflète le statut serveur, sans donnée interne.
    $public = $this->getJson("/api/public/pay/{$request->reference}")->assertOk()->json();
    expect(json_encode($public))->toContain('confirmed')->not->toContain($business->id);

    // 6. Une seule commission : 2 % (valeur de démonstration) du montant demandé, hors suffixe unique.
    $fees = FeeLedgerEntry::where('payment_request_id', $request->id)->where('type', 'fee')->get();
    expect($fees)->toHaveCount(1)
        ->and($fees->first()->amount)->toBe('2000000')
        ->and($fees->first()->mode)->toBe('test');

    // 7. Webhook payment.confirmed enregistré et livré avec une signature.
    $delivery = WebhookDelivery::where('event_type', 'payment.confirmed')->first();
    expect($delivery)->not->toBeNull()->and($delivery->delivered_at)->not->toBeNull();
    Http::assertSent(fn ($req) => $req->hasHeader('Kassa-Signature') && str_contains($req->url(), 'merchant.example'));

    // 8. Facture de la période (mode test).
    $invoice = app(InvoiceGenerator::class)->generateFor(Business::findOrFail($business->id), now()->startOfMonth(), now()->endOfMonth(), 'test');
    expect($invoice)->not->toBeNull()
        ->and($invoice->total)->toBe('2000000')
        ->and($invoice->status)->toBe(InvoiceStatus::Issued);

    // 9. Règlement : l'admin configure l'adresse Kassa ; le commerçant envoie 2 USDT depuis son adresse et soumet le hash.
    $admin = User::factory()->create(['is_staff' => true]);
    $kassaAddress = TronAddress::fromHex('41'.str_repeat('5a', 20));
    app(PlatformSettings::class)->set(PlatformSettings::FEE_COLLECTION_ADDRESS, $kassaAddress->base58, $admin, 'Configuration de test');

    $txHash = app(ProviderRegistry::class)->forMode('test')
        ->injectTokenTransfer(TronAddress::fromBase58(TEST_TRON_ADDRESS), $kassaAddress, BigInteger::of('2000000'));

    $this->actingAs($user->fresh());
    $this->withHeaders($test)->postJson('/api/dashboard/settlements', ['tx_hash' => $txHash])->assertSuccessful();

    $invoice->refresh();
    expect($invoice->status)->toBe(InvoiceStatus::Paid)
        ->and($invoice->amount_paid)->toBe('2000000');

    // 10. Le même hash ne peut pas servir deux fois.
    $this->withHeaders($test)->postJson('/api/dashboard/settlements', ['tx_hash' => $txHash])->assertUnprocessable();
});
