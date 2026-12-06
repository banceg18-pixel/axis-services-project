<?php

use App\Models\ApiRequestLog;
use App\Support\CurrentBusiness;
use Illuminate\Support\Facades\Route;

require_once __DIR__.'/Helpers.php';

beforeEach(function () {
    // Routes de test isolées : vérifient le middleware sans dépendre des autres modules.
    Route::middleware('kassa.apikey:payment_requests:read')->get('/api/v1/_test/read', fn (CurrentBusiness $c) => response()->json([
        'business' => $c->business()->id, 'mode' => $c->mode, 'actor' => $c->actorType(),
    ]));
    Route::middleware('kassa.apikey:payment_requests:write')->post('/api/v1/_test/write', fn () => response()->json(['ok' => true], 201));
    Route::middleware('kassa.apikey:payment_requests:read,transactions:read')->get('/api/v1/_test/multi', fn () => response()->json(['ok' => true]));

    [$this->user, $this->business] = merchant();
});

it('authentifie une clé valide et remplit le contexte', function () {
    [, $plain] = devApiKey($this->business, $this->user, 'live');

    $this->getJson('/api/v1/_test/read', devBearer($plain))
        ->assertOk()
        ->assertJson(['business' => $this->business->id, 'mode' => 'live', 'actor' => 'api'])
        ->assertHeader('X-RateLimit-Limit', '100');
});

it('refuse une clé absente, mal formée ou inconnue', function (?string $token) {
    $headers = $token === null ? [] : ['Authorization' => 'Bearer '.$token];

    $this->getJson('/api/v1/_test/read', $headers)
        ->assertUnauthorized()
        ->assertJsonPath('error.type', 'authentication_error')
        ->assertJsonPath('error.code', 'invalid_api_key');
})->with([null, 'abc', 'kssa_test_AAAAAAAA_'.str_repeat('B', 32), 'kssa_prod_AAAAAAAA_'.str_repeat('B', 32)]);

it('refuse un secret incorrect pour un préfixe existant', function () {
    [$key] = devApiKey($this->business, $this->user);

    $this->getJson('/api/v1/_test/read', devBearer($key->prefix.'_'.str_repeat('Z', 32)))
        ->assertUnauthorized()->assertJsonPath('error.code', 'invalid_api_key');
});

it('refuse une clé révoquée ou expirée', function (string $field) {
    [$key, $plain] = devApiKey($this->business, $this->user);
    $key->forceFill([$field => now()->subMinute()])->save();

    $this->getJson('/api/v1/_test/read', devBearer($plain))
        ->assertUnauthorized()->assertJsonPath('error.code', 'api_key_revoked');
})->with(['revoked_at', 'expires_at']);

it('refuse un scope manquant', function () {
    [, $plain] = devApiKey($this->business, $this->user, 'test', ['payment_requests:read']);

    $this->postJson('/api/v1/_test/write', [], devBearer($plain))
        ->assertForbidden()->assertJsonPath('error.code', 'insufficient_scope');
    $this->getJson('/api/v1/_test/multi', devBearer($plain))
        ->assertForbidden()->assertJsonPath('error.code', 'insufficient_scope');
});

it('autorise les lectures mais refuse les écritures d\'une entreprise suspendue', function () {
    [, $plain] = devApiKey($this->business, $this->user);
    $this->business->forceFill(['status' => 'suspended'])->save();

    $this->getJson('/api/v1/_test/read', devBearer($plain))->assertOk();
    $this->postJson('/api/v1/_test/write', [], devBearer($plain))
        ->assertForbidden()->assertJsonPath('error.code', 'business_suspended');
});

it('limite le débit par clé (429 avec Retry-After)', function () {
    config(['kassa_developer.api_keys.rate_limit_per_minute' => 3]);
    [, $plain] = devApiKey($this->business, $this->user);

    foreach (range(1, 3) as $i) {
        $this->getJson('/api/v1/_test/read', devBearer($plain))->assertOk();
    }

    $this->getJson('/api/v1/_test/read', devBearer($plain))
        ->assertStatus(429)
        ->assertHeader('Retry-After')
        ->assertJsonPath('error.type', 'rate_limit_error');
});

it('journalise les appels et met à jour la dernière utilisation', function () {
    [$key, $plain] = devApiKey($this->business, $this->user);

    $this->getJson('/api/v1/_test/read', devBearer($plain))->assertOk();

    expect(ApiRequestLog::where('api_key_id', $key->id)->first())
        ->status->toBe(200)
        ->path->toBe('/api/v1/_test/read')
        ->and($key->refresh()->last_used_at)->not->toBeNull();
});

it('ne stocke jamais le secret en clair', function () {
    [$key, $plain] = devApiKey($this->business, $this->user);
    $secret = substr($plain, strrpos($plain, '_') + 1);

    expect($key->secret_hash)->toBe(hash('sha256', $secret))
        ->and(json_encode($key->getAttributes()))->not->toContain($secret)
        ->and($key->toArray())->not->toHaveKey('secret_hash');
});
