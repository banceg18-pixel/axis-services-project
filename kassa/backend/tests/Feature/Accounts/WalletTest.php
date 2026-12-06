<?php

use App\Domain\Wallet\Notifications\PrimaryWalletChanged;
use App\Domain\Wallet\TronAddress;
use App\Models\PaymentRequest;
use App\Models\WalletAddress;
use Illuminate\Support\Facades\Notification;

function freshAddress(): string
{
    return TronAddress::fromHex('41'.bin2hex(random_bytes(20)))->base58;
}

it('ajoute une première adresse qui devient principale, non vérifiée', function () {
    [$user] = merchant(wallet: false);

    $this->actingAs($user)->postJson('/api/dashboard/wallets', ['address' => TEST_TRON_ADDRESS, 'label' => 'Trust Wallet'])
        ->assertCreated()
        ->assertJsonPath('data.is_primary', true)
        ->assertJsonPath('data.verification.status', 'unverified');
});

it('refuse une adresse invalide', function (string $address) {
    [$user] = merchant(wallet: false);

    $this->actingAs($user)->postJson('/api/dashboard/wallets', ['address' => $address, 'label' => 'X'])
        ->assertUnprocessable()->assertJsonValidationErrors('address');
})->with(['format Ethereum' => '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf', 'checksum faux' => 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU8', 'vide' => '']);

it('refuse une adresse déjà enregistrée, sans révéler par qui', function () {
    merchant(); // possède TEST_TRON_ADDRESS
    [$user] = merchant(wallet: false, address: freshAddress());

    $response = $this->actingAs($user)->postJson('/api/dashboard/wallets', ['address' => TEST_TRON_ADDRESS, 'label' => 'X'])
        ->assertUnprocessable()->assertJsonValidationErrors('address');

    expect($response->json('errors.address.0'))->not->toContain('Atelier');
});

it('renvoie 404 pour l\'adresse d\'un autre commerçant', function () {
    [, , $foreignWallet] = merchant();
    [$user] = merchant(wallet: false);

    $this->actingAs($user);
    $this->getJson("/api/dashboard/wallets/{$foreignWallet->id}")->assertNotFound();
    $this->patchJson("/api/dashboard/wallets/{$foreignWallet->id}", ['label' => 'volé'])->assertNotFound();
    $this->deleteJson("/api/dashboard/wallets/{$foreignWallet->id}")->assertNotFound();
    $this->postJson("/api/dashboard/wallets/{$foreignWallet->id}/primary", ['password' => 'password'])->assertNotFound();
    $this->postJson("/api/dashboard/wallets/{$foreignWallet->id}/verification/signature/challenge")->assertNotFound();

    expect($foreignWallet->fresh()->label)->toBe('Principal');
});

it('renomme une adresse mais interdit d\'en changer la valeur', function () {
    [$user, , $wallet] = merchant();

    $this->actingAs($user)->patchJson("/api/dashboard/wallets/{$wallet->id}", ['label' => 'Ledger'])->assertOk()->assertJsonPath('data.label', 'Ledger');
    $this->patchJson("/api/dashboard/wallets/{$wallet->id}", ['label' => 'X', 'address' => freshAddress()])->assertUnprocessable();
});

it('change l\'adresse principale seulement avec le mot de passe, avec délai de sécurité', function () {
    Notification::fake();
    [$user, $business, $first] = merchant();
    $second = WalletAddress::create(['business_id' => $business->id, 'address' => freshAddress(), 'label' => 'Second',
        'verification_status' => 'verified', 'verified_at' => now()]);

    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$second->id}/primary")->assertUnprocessable()->assertJsonValidationErrors('password');
    $this->postJson("/api/dashboard/wallets/{$second->id}/primary", ['password' => 'mauvais'])->assertUnprocessable();
    expect($second->fresh()->is_primary)->toBeFalse();

    $this->postJson("/api/dashboard/wallets/{$second->id}/primary", ['password' => 'password'])->assertOk()->assertJsonPath('data.is_primary', true);

    expect($first->fresh()->is_primary)->toBeFalse()
        ->and($second->fresh()->usable_from->isFuture())->toBeTrue();
    Notification::assertSentTo($user, PrimaryWalletChanged::class);
});

it('archive une adresse sans demande active et refuse sinon', function () {
    [$user, $business, $wallet] = merchant();
    $other = WalletAddress::create(['business_id' => $business->id, 'address' => freshAddress(), 'label' => 'Autre']);

    PaymentRequest::create([
        'business_id' => $business->id, 'wallet_address_id' => $wallet->id, 'reference' => 'ref_'.bin2hex(random_bytes(8)),
        'mode' => 'test', 'amount_requested' => '1000000', 'amount_expected' => '1000100', 'status' => 'pending',
        'expires_at' => now()->addHour(), 'grace_until' => now()->addDays(3),
    ]);

    $this->actingAs($user)->deleteJson("/api/dashboard/wallets/{$wallet->id}")->assertConflict()->assertJsonPath('code', 'wallet_has_active_requests');
    $this->deleteJson("/api/dashboard/wallets/{$other->id}")->assertOk();

    expect($other->fresh()->archived_at)->not->toBeNull();
    $this->getJson('/api/dashboard/wallets')->assertJsonCount(1, 'data');
    $this->getJson('/api/dashboard/wallets?include_archived=1')->assertJsonCount(2, 'data');
});

it('donne l\'historique d\'utilisation d\'une adresse', function () {
    [$user, $business, $wallet] = merchant();
    PaymentRequest::create([
        'business_id' => $business->id, 'wallet_address_id' => $wallet->id, 'reference' => 'ref_hist', 'mode' => 'test',
        'amount_requested' => '5000000', 'amount_expected' => '5000100', 'status' => 'confirmed',
        'expires_at' => now()->addHour(), 'grace_until' => now()->addDays(3),
    ]);

    $this->actingAs($user)->getJson("/api/dashboard/wallets/{$wallet->id}/history")->assertOk()
        ->assertJsonPath('data.payment_requests_count', 1)
        ->assertJsonPath('data.recent.0.reference', 'ref_hist');
});
