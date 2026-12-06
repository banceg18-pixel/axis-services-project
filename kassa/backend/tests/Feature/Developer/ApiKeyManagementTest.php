<?php

use App\Domain\Wallet\TronAddress;
use App\Models\ApiKey;
use App\Models\AuditLog;
use App\Models\User;

require_once __DIR__.'/Helpers.php';

beforeEach(function () {
    [$this->user, $this->business] = merchant();
    $this->actingAs($this->user, 'sanctum');
});

it('crée une clé de test et n\'affiche le secret qu\'une fois', function () {
    $response = $this->postJson('/api/dashboard/api-keys', [
        'name' => 'Boutique', 'mode' => 'test', 'scopes' => ['payment_requests:read', 'payment_requests:write'],
    ])->assertCreated();

    $secret = $response->json('secret');
    expect($secret)->toMatch('/^kssa_test_[A-Za-z0-9]{8}_[A-Za-z0-9]{32}$/');

    $list = $this->getJson('/api/dashboard/api-keys')->assertOk();
    expect($list->getContent())->not->toContain(substr($secret, -32))
        ->and($list->json('data.0.status'))->toBe('active');

    expect(AuditLog::where('action', 'api_key.created')->exists())->toBeTrue();
});

it('exige le mot de passe pour une clé de production', function () {
    $this->postJson('/api/dashboard/api-keys', ['name' => 'Prod', 'mode' => 'live', 'scopes' => ['payment_requests:read']])
        ->assertStatus(422)->assertJsonValidationErrors('password');

    $this->postJson('/api/dashboard/api-keys', ['name' => 'Prod', 'mode' => 'live', 'scopes' => ['payment_requests:read'], 'password' => 'mauvais'])
        ->assertStatus(422)->assertJsonValidationErrors('password');

    $this->postJson('/api/dashboard/api-keys', ['name' => 'Prod', 'mode' => 'live', 'scopes' => ['payment_requests:read'], 'password' => 'password'])
        ->assertCreated()->assertJsonPath('data.mode', 'live');
});

it('refuse un scope inconnu', function () {
    $this->postJson('/api/dashboard/api-keys', ['name' => 'X', 'mode' => 'test', 'scopes' => ['admin:all']])
        ->assertStatus(422)->assertJsonValidationErrors('scopes.0');
});

it('remplace une clé avec délai de grâce ou immédiatement', function () {
    [$old, $oldPlain] = devApiKey($this->business, $this->user);

    $new = $this->postJson("/api/dashboard/api-keys/{$old->id}/roll")->assertCreated();
    expect($old->refresh()->expires_at->isFuture())->toBeTrue()
        ->and($old->revoked_at)->toBeNull()
        ->and($new->json('secret'))->not->toBe($oldPlain);

    [$other] = devApiKey($this->business, $this->user);
    $this->postJson("/api/dashboard/api-keys/{$other->id}/roll", ['immediately' => true])->assertCreated();
    expect($other->refresh()->revoked_at)->not->toBeNull();
});

it('révoque une clé, qui cesse immédiatement de fonctionner', function () {
    [$key, $plain] = devApiKey($this->business, $this->user);

    $this->deleteJson("/api/dashboard/api-keys/{$key->id}")->assertOk()->assertJsonPath('data.status', 'revoked');
    $this->getJson('/api/v1/webhook-endpoints', devBearer($plain))->assertUnauthorized()->assertJsonPath('error.code', 'api_key_revoked');
});

it('affiche le journal des appels d\'une clé', function () {
    [$key, $plain] = devApiKey($this->business, $this->user);
    $this->getJson('/api/v1/webhook-endpoints', devBearer($plain))->assertOk();

    $this->getJson("/api/dashboard/api-keys/{$key->id}/logs")->assertOk()->assertJsonPath('data.0.status', 200);
});

it('isole les clés d\'un autre commerçant', function () {
    [$otherUser, $otherBusiness] = merchant(true, TronAddress::fromHex('41'.str_repeat('33', 20))->base58);
    [$foreign] = devApiKey($otherBusiness, $otherUser);

    $this->deleteJson("/api/dashboard/api-keys/{$foreign->id}")->assertNotFound()->assertJsonPath('error.code', 'resource_missing');
    expect($foreign->refresh()->revoked_at)->toBeNull();
    $this->getJson('/api/dashboard/api-keys')->assertOk()->assertJsonCount(0, 'data');
});

it('refuse les outils développeurs à un membre en lecture seule', function () {
    $viewer = User::factory()->create();
    $this->business->members()->create(['user_id' => $viewer->id, 'role' => 'viewer']);

    $this->actingAs($viewer, 'sanctum')->getJson('/api/dashboard/api-keys')
        ->assertForbidden()->assertJsonPath('error.code', 'insufficient_role');
});

it('exige une session pour la gestion des clés', function () {
    auth()->forgetGuards();
    $this->app['auth']->guard('sanctum')->forgetUser();

    $this->withHeaders(['Accept' => 'application/json'])->getJson('/api/dashboard/api-keys')->assertUnauthorized();
    expect(ApiKey::count())->toBe(0);
})->skip(fn () => false);
