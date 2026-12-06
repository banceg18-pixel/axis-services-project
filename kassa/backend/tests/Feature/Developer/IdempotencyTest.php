<?php

use App\Domain\Wallet\TronAddress;
use App\Models\IdempotencyKey;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;

require_once __DIR__.'/Helpers.php';

beforeEach(function () {
    $this->calls = 0;
    Route::middleware(['kassa.apikey:payment_requests:write', 'kassa.idempotent'])
        ->post('/api/v1/_test/create', function (Request $request) {
            $this->calls++;

            return response()->json([
                'id' => (string) Str::ulid(),
                'idempotency_key_id' => $request->attributes->get('idempotency_key_id'),
            ], 201);
        });
    Route::middleware(['kassa.apikey:payment_requests:write', 'kassa.idempotent'])
        ->post('/api/v1/_test/boom', fn () => abort(500));

    [$this->user, $this->business] = merchant();
    [, $this->plain] = devApiKey($this->business, $this->user);
});

it('exige l\'en-tête Idempotency-Key', function () {
    $this->postJson('/api/v1/_test/create', ['a' => 1], devBearer($this->plain))
        ->assertStatus(400)->assertJsonPath('error.code', 'idempotency_key_required');
});

it('rejoue la réponse d\'une requête identique sans réexécuter l\'action', function () {
    $headers = devBearer($this->plain) + ['Idempotency-Key' => 'cmd-42'];

    $first = $this->postJson('/api/v1/_test/create', ['amount' => '10'], $headers)->assertCreated();
    $second = $this->postJson('/api/v1/_test/create', ['amount' => '10'], $headers)->assertCreated()
        ->assertHeader('Idempotent-Replayed', 'true');

    expect($second->json('id'))->toBe($first->json('id'))
        ->and($this->calls)->toBe(1)
        ->and($first->json('idempotency_key_id'))->toBe(IdempotencyKey::first()->id);
});

it('refuse la même clé avec un corps différent (409)', function () {
    $headers = devBearer($this->plain) + ['Idempotency-Key' => 'cmd-43'];

    $this->postJson('/api/v1/_test/create', ['amount' => '10'], $headers)->assertCreated();
    $this->postJson('/api/v1/_test/create', ['amount' => '11'], $headers)
        ->assertStatus(409)->assertJsonPath('error.code', 'idempotency_conflict');
});

it('refuse une requête concurrente en cours (409)', function () {
    IdempotencyKey::create([
        'business_id' => $this->business->id,
        'key' => 'cmd-44',
        'request_hash' => hash('sha256', 'POST api/v1/_test/create'."\n".'test'."\n".json_encode(['amount' => '10'])),
        'locked_until' => now()->addMinute(),
    ]);

    $this->postJson('/api/v1/_test/create', ['amount' => '10'], devBearer($this->plain) + ['Idempotency-Key' => 'cmd-44'])
        ->assertStatus(409)->assertJsonPath('error.code', 'request_in_progress');
});

it('n\'enregistre pas les erreurs serveur : la clé peut être réutilisée', function () {
    $this->postJson('/api/v1/_test/boom', [], devBearer($this->plain) + ['Idempotency-Key' => 'cmd-45'])->assertStatus(500);

    expect(IdempotencyKey::where('key', 'cmd-45')->exists())->toBeFalse();
});

it('isole les clés d\'idempotence par entreprise', function () {
    [$otherUser, $otherBusiness] = merchant(true, TronAddress::fromHex('41'.str_repeat('22', 20))->base58);
    [, $otherPlain] = devApiKey($otherBusiness, $otherUser);

    $a = $this->postJson('/api/v1/_test/create', ['x' => 1], devBearer($this->plain) + ['Idempotency-Key' => 'same'])->json('id');
    $b = $this->postJson('/api/v1/_test/create', ['x' => 1], devBearer($otherPlain) + ['Idempotency-Key' => 'same'])->json('id');

    expect($a)->not->toBe($b)->and($this->calls)->toBe(2);
});
