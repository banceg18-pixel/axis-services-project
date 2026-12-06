<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

beforeEach(function () {
    Route::get('/api/v1/_test/crash', fn () => throw new RuntimeException('détail interne secret'));
    Route::post('/api/v1/_test/validate', fn (Request $r) => $r->validate(['amount' => ['required']]));
});

it('formate les 404 sans nommer les modèles internes', function () {
    $this->getJson('/api/v1/introuvable')
        ->assertNotFound()
        ->assertJsonPath('error.type', 'invalid_request_error')
        ->assertJsonPath('error.code', 'resource_missing')
        ->assertJsonStructure(['error' => ['type', 'code', 'message'], 'request_id']);
});

it('formate les erreurs de validation en gardant la clé errors', function () {
    $this->postJson('/api/v1/_test/validate', [])
        ->assertStatus(422)
        ->assertJsonPath('error.code', 'validation_failed')
        ->assertJsonPath('error.param', 'amount')
        ->assertJsonValidationErrors('amount');
});

it('masque le détail des erreurs serveur hors mode debug', function () {
    config(['app.debug' => false]);

    $response = $this->getJson('/api/v1/_test/crash')->assertStatus(500)
        ->assertJsonPath('error.type', 'api_error')
        ->assertJsonPath('error.code', 'server_error');

    expect($response->getContent())->not->toContain('détail interne secret');
});

it('reprend un identifiant de requête valide et l\'ajoute à la réponse', function () {
    $this->getJson('/api/v1/introuvable', ['X-Request-Id' => 'client-req-12345'])
        ->assertHeader('X-Request-Id', 'client-req-12345')
        ->assertJsonPath('request_id', 'client-req-12345');

    $this->getJson('/api/v1/introuvable', ['X-Request-Id' => "bad\nvalue"])
        ->assertJsonPath('request_id', fn ($id) => str_starts_with($id, 'req_'));
});
