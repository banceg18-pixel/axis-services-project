<?php

use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\Notifications\WalletVerified;
use App\Domain\Wallet\TronAddress;
use App\Models\PlatformSetting;
use App\Models\WalletAddress;
use Illuminate\Support\Facades\Notification;
use Tests\Feature\Accounts\Support\FakeTransferVerifier;
use Tests\Unit\Accounts\Support\TestSigner;

beforeEach(function () {
    Notification::fake();
    $this->verifier = new FakeTransferVerifier;
    $this->app->instance(VerifiesTransfers::class, $this->verifier);
});

/** Commerçant dont l'adresse principale (non vérifiée) est contrôlée par $signer. */
function unverifiedMerchant(?TestSigner $signer = null): array
{
    $signer ??= TestSigner::random();
    [$user, $business, $wallet] = merchant(address: $signer->address()->base58);
    $wallet->update(['verification_status' => 'unverified', 'verification_method' => null, 'verified_at' => null, 'usable_from' => null]);

    return [$user, $business, $wallet->fresh(), $signer];
}

function kassaVerificationAddress(): TronAddress
{
    $address = TronAddress::fromHex('41'.str_repeat('9a', 20));
    PlatformSetting::create(['key' => PlatformSettings::WALLET_VERIFICATION_ADDRESS, 'value' => ['v' => $address->base58]]);

    return $address;
}

// --- Signature de message -------------------------------------------------------------

it('vérifie une adresse par signature de message', function () {
    [$user, , $wallet, $signer] = unverifiedMerchant();

    $message = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature/challenge")
        ->assertOk()->json('data.message');
    expect($message)->toContain($wallet->address);

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => $signer->sign($message)])
        ->assertOk()->assertJsonPath('data.verification.status', 'verified')->assertJsonPath('data.verification.method', 'signature');

    expect($wallet->fresh()->usable_from)->not->toBeNull();
    Notification::assertSentTo($user, WalletVerified::class);
});

it('refuse une signature produite par une autre adresse', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $intruder = TestSigner::random();

    $message = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature/challenge")->json('data.message');

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => $intruder->sign($message)])
        ->assertUnprocessable()->assertJsonPath('code', 'signature_address_mismatch');
    expect($wallet->fresh()->isVerified())->toBeFalse();
});

it('refuse la signature d\'un autre message que le défi', function () {
    [$user, , $wallet, $signer] = unverifiedMerchant();
    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature/challenge");

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => $signer->sign('autre message')])
        ->assertUnprocessable()->assertJsonPath('code', 'signature_address_mismatch');
});

it('refuse une signature malformée', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature/challenge");

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => '0xdeadbeef'])
        ->assertUnprocessable()->assertJsonPath('code', 'signature_malformed');
});

it('refuse un défi de signature expiré', function () {
    [$user, , $wallet, $signer] = unverifiedMerchant();
    $message = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature/challenge")->json('data.message');

    $this->travel(16)->minutes();

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => $signer->sign($message)])
        ->assertStatus(410)->assertJsonPath('code', 'challenge_expired');
    expect($wallet->fresh()->verification_status)->toBe('failed');
});

it('refuse une signature sans défi en cours', function () {
    [$user, , $wallet, $signer] = unverifiedMerchant();

    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/signature", ['signature' => $signer->sign('x')])
        ->assertConflict()->assertJsonPath('code', 'no_pending_challenge');
});

it('applique le délai de sécurité à une nouvelle adresse principale vérifiée si une autre l\'était déjà', function () {
    [$user, $business] = merchant(); // adresse principale déjà vérifiée
    $signer = TestSigner::random();
    $new = WalletAddress::create(['business_id' => $business->id, 'address' => $signer->address()->base58, 'label' => 'Nouvelle']);
    WalletAddress::where('business_id', $business->id)->whereKeyNot($new->id)->update(['is_primary' => false]);
    $new->update(['is_primary' => true]);

    $message = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$new->id}/verification/signature/challenge")->json('data.message');
    $this->postJson("/api/dashboard/wallets/{$new->id}/verification/signature", ['signature' => $signer->sign($message)])->assertOk();

    expect($new->fresh()->usable_from->isFuture())->toBeTrue();
});

// --- Micro-transfert de preuve --------------------------------------------------------

it('refuse la vérification par transfert si l\'adresse Kassa n\'est pas configurée', function () {
    [$user, , $wallet] = unverifiedMerchant();

    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")
        ->assertConflict()->assertJsonPath('code', 'transfer_verification_not_configured');
});

it('vérifie une adresse par micro-transfert de TRX', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();

    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")
        ->assertOk()->assertJsonPath('data.to_address', $kassa->base58)->json('data');
    expect((int) $challenge['amount_sun'])->toBeGreaterThan(1_000_000)->toBeLessThan(2_000_000);

    $tx = str_repeat('ab', 32);
    $this->verifier->addTrx($tx, TronAddress::fromBase58($wallet->address), $kassa, (int) $challenge['amount_sun']);

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => '0x'.$tx])
        ->assertOk()->assertJsonPath('data.verification.status', 'verified')->assertJsonPath('data.verification.method', 'micro_transfer');
    expect($wallet->fresh()->verification_tx_hash)->toBe($tx);
});

it('refuse un micro-transfert d\'un mauvais montant', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();
    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")->json('data');

    $tx = str_repeat('cd', 32);
    $this->verifier->addTrx($tx, TronAddress::fromBase58($wallet->address), $kassa, (int) $challenge['amount_sun'] + 1);

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertUnprocessable()->assertJsonPath('code', 'transfer_amount_mismatch');
    expect($wallet->fresh()->isVerified())->toBeFalse();
});

it('refuse un micro-transfert provenant d\'une autre adresse', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();
    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")->json('data');

    $tx = str_repeat('ef', 32);
    $this->verifier->addTrx($tx, TronAddress::fromHex('41'.str_repeat('11', 20)), $kassa, (int) $challenge['amount_sun']);

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertUnprocessable()->assertJsonPath('code', 'transfer_not_found');
});

it('refuse un défi de transfert expiré', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();
    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")->json('data');
    $tx = str_repeat('12', 32);
    $this->verifier->addTrx($tx, TronAddress::fromBase58($wallet->address), $kassa, (int) $challenge['amount_sun']);

    $this->travel(25)->hours();

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertStatus(410)->assertJsonPath('code', 'challenge_expired');
});

it('n\'accepte pas un transfert antérieur au défi', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();
    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")->json('data');
    $tx = str_repeat('34', 32);
    $this->verifier->addTrx($tx, TronAddress::fromBase58($wallet->address), $kassa, (int) $challenge['amount_sun'], at: now()->subDays(2));

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertUnprocessable()->assertJsonPath('code', 'transfer_outside_window');
});

it('attend la finalité du micro-transfert', function () {
    [$user, , $wallet] = unverifiedMerchant();
    $kassa = kassaVerificationAddress();
    $challenge = $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge")->json('data');
    $tx = str_repeat('56', 32);
    $this->verifier->addTrx($tx, TronAddress::fromBase58($wallet->address), $kassa, (int) $challenge['amount_sun'], finality: 'included');

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertConflict()->assertJsonPath('code', 'transfer_not_final');
    expect($wallet->fresh()->isVerified())->toBeFalse();
});

it('ne vérifie jamais l\'adresse si le fournisseur est indisponible', function () {
    [$user, , $wallet] = unverifiedMerchant();
    kassaVerificationAddress();
    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge");
    $this->verifier->unavailable = true;

    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => str_repeat('78', 32)])
        ->assertStatus(503)->assertJsonPath('code', 'provider_unavailable');
    expect($wallet->fresh()->isVerified())->toBeFalse();
});

it('refuse de réutiliser une transaction déjà utilisée pour une autre vérification', function () {
    [$user, , $wallet] = unverifiedMerchant();
    kassaVerificationAddress();
    [, , $otherWallet] = merchant(address: TronAddress::fromHex('41'.str_repeat('77', 20))->base58);
    $tx = str_repeat('90', 32);
    $otherWallet->update(['verification_tx_hash' => $tx]);

    $this->actingAs($user)->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer/challenge");
    $this->postJson("/api/dashboard/wallets/{$wallet->id}/verification/transfer", ['tx_hash' => $tx])
        ->assertUnprocessable()->assertJsonPath('code', 'transfer_already_used');
});
