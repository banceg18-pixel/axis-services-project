<?php

use App\Models\Business;
use App\Models\User;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Laravel\Socialite\Two\User as GoogleUser;
use PragmaRX\Google2FA\Google2FA;

beforeEach(function () {
    config([
        'services.google.client_id' => 'client-id-test',
        'services.google.client_secret' => 'client-secret-test',
        'kassa.frontend_url' => 'http://front.test',
    ]);
});

/** Simule le retour de Google avec le profil donné. */
function fakeGoogleUser(array $overrides = []): GoogleUser
{
    $data = array_merge([
        'id' => 'google-123',
        'name' => 'Claire Martin',
        'email' => 'Claire@Example.test',
        'email_verified' => true,
    ], $overrides);

    $user = (new GoogleUser)->setRaw($data)->map([
        'id' => $data['id'],
        'name' => $data['name'],
        'email' => $data['email'],
    ]);

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->andReturn($user);
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    return $user;
}

it('indique si la connexion Google est disponible', function () {
    $this->getJson('/api/auth/providers')->assertOk()->assertJsonPath('data.google', true);

    config(['services.google.client_id' => null]);
    $this->getJson('/api/auth/providers')->assertOk()->assertJsonPath('data.google', false);
});

it('renvoie vers la connexion quand Google n\'est pas configuré', function () {
    config(['services.google.client_secret' => null]);

    $this->get('/auth/google/redirect')->assertRedirect('http://front.test/login?oauth=unavailable');
});

it('crée un compte commerçant vérifié à la première connexion Google', function () {
    fakeGoogleUser();

    $this->get('/auth/google/callback?code=abc&state=xyz')->assertRedirect('http://front.test/app/onboarding');

    $user = User::where('email', 'claire@example.test')->firstOrFail();
    expect($user->google_id)->toBe('google-123')
        ->and($user->hasVerifiedEmail())->toBeTrue()
        ->and($user->membershipRole($user->currentBusiness()))->toBe('owner')
        ->and($user->is_staff)->toBeFalse();
    $this->assertAuthenticatedAs($user);
});

it('relie un compte existant ayant la même adresse vérifiée par Google', function () {
    $existing = User::factory()->create(['email' => 'claire@example.test']);
    fakeGoogleUser();

    $this->get('/auth/google/callback?code=abc')->assertRedirect('http://front.test/app');

    expect($existing->fresh()->google_id)->toBe('google-123')
        ->and(User::count())->toBe(1)
        ->and(Business::count())->toBe(0);
    $this->assertAuthenticatedAs($existing);
});

it('refuse une adresse que Google n\'a pas vérifiée', function () {
    User::factory()->create(['email' => 'claire@example.test']);
    fakeGoogleUser(['email_verified' => false]);

    $this->get('/auth/google/callback?code=abc')->assertRedirect('http://front.test/login?oauth=unverified');

    expect(User::first()->google_id)->toBeNull();
    $this->assertGuest();
});

it('exige le code 2FA quand la double authentification est active', function () {
    $user = User::factory()->create([
        'email' => 'claire@example.test',
        'two_factor_secret' => encrypt((new Google2FA)->generateSecretKey()),
        'two_factor_confirmed_at' => now(),
    ]);
    fakeGoogleUser();

    $this->get('/auth/google/callback?code=abc')
        ->assertRedirect('http://front.test/login?two_factor=1')
        ->assertSessionHas('login.id', $user->id);

    $this->assertGuest();
});

it('gère l\'annulation par l\'utilisateur et les erreurs de Google', function () {
    $this->get('/auth/google/callback?error=access_denied')->assertRedirect('http://front.test/login?oauth=cancelled');

    $provider = Mockery::mock(Provider::class);
    $provider->shouldReceive('user')->andThrow(new InvalidStateException);
    Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

    $this->get('/auth/google/callback?code=abc')->assertRedirect('http://front.test/login?oauth=error');
    $this->assertGuest();
});
