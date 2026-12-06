<?php

use App\Models\ApiKey;
use App\Models\AuditLog;
use App\Models\WalletAddress;

it('affiche et met à jour le profil et la facturation de l\'entreprise', function () {
    [$user, $business] = merchant(wallet: false);

    $this->actingAs($user)->getJson('/api/dashboard/business')->assertOk()->assertJsonPath('data.id', $business->id);

    $this->putJson('/api/dashboard/business', [
        'name' => 'Atelier Moka', 'website' => 'https://atelier-moka.test', 'legal_name' => 'Atelier Moka SARL',
        'country' => 'fr', 'billing_address' => '1 rue de la Paix, Paris', 'billing_email' => 'compta@atelier-moka.test',
    ])->assertOk()->assertJsonPath('data.country', 'FR')->assertJsonPath('data.legal_name', 'Atelier Moka SARL');

    expect(AuditLog::where('action', 'business.updated')->where('subject_id', $business->id)->exists())->toBeTrue();
});

it('valide les données de l\'entreprise', function () {
    [$user] = merchant(wallet: false);

    $this->actingAs($user)->putJson('/api/dashboard/business', ['name' => '', 'country' => 'FRA', 'billing_email' => 'pas-un-email', 'website' => 'javascript:alert(1)'])
        ->assertUnprocessable()->assertJsonValidationErrors(['name', 'country', 'billing_email', 'website']);
});

it('n\'expose que l\'entreprise de l\'utilisateur connecté', function () {
    [$user, $business] = merchant(wallet: false);
    [, $other] = merchant(wallet: false, address: 'TJRabPrwbZy45sbavfcjinPJC18kjpRTv8');

    $this->actingAs($user)->getJson('/api/dashboard/business')->assertJsonPath('data.id', $business->id);
    $this->putJson('/api/dashboard/business', ['name' => 'Piratage'])->assertOk();

    expect($other->fresh()->name)->toBe('Atelier Test');
});

it('calcule les étapes d\'onboarding à partir des données réelles', function () {
    [$user, $business] = merchant(wallet: false);

    $steps = collect($this->actingAs($user)->getJson('/api/dashboard/business/onboarding')->assertOk()->json('data.steps'))->keyBy('key');
    expect($steps['profile']['done'])->toBeTrue()
        ->and($steps['billing']['done'])->toBeFalse()
        ->and($steps['wallet']['done'])->toBeFalse()
        ->and($steps['api_guide']['done'])->toBeFalse();

    ApiKey::create(['business_id' => $business->id, 'mode' => 'test', 'name' => 'k', 'prefix' => 'kssa_test_abc', 'secret_hash' => str_repeat('a', 64), 'last_four' => 'abcd', 'scopes' => [], 'created_by' => $user->id]);
    expect(collect($this->getJson('/api/dashboard/business/onboarding')->json('data.steps'))->firstWhere('key', 'api_guide')['done'])->toBeTrue();
});

it('refuse de terminer l\'onboarding tant que les étapes obligatoires manquent', function () {
    [$user, $business] = merchant(wallet: false);

    $this->actingAs($user)->postJson('/api/dashboard/business/onboarding/complete')
        ->assertUnprocessable()->assertJsonPath('code', 'onboarding_incomplete');

    $business->update(['legal_name' => 'X SARL', 'country' => 'FR', 'billing_address' => 'Paris', 'billing_email' => 'a@b.test']);
    WalletAddress::create(['business_id' => $business->id, 'address' => TEST_TRON_ADDRESS, 'label' => 'P', 'is_primary' => true, 'verification_status' => 'unverified']);
    $this->postJson('/api/dashboard/business/onboarding/complete')->assertUnprocessable();

    WalletAddress::first()->update(['verification_status' => 'verified', 'verified_at' => now()]);
    $this->postJson('/api/dashboard/business/onboarding/complete')->assertOk()->assertJsonPath('data.completed_at', fn ($v) => $v !== null);
});

it('laisse une entreprise suspendue consultable', function () {
    [$user, $business] = merchant(wallet: false);
    $business->update(['status' => 'suspended', 'suspended_reason' => 'Facture impayée']);

    $this->actingAs($user)->getJson('/api/dashboard/business')->assertOk()
        ->assertJsonPath('data.status', 'suspended')->assertJsonPath('data.suspended_reason', 'Facture impayée');
});
