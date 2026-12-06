<?php

it('identifie l\'API à la racine', function () {
    $this->getJson('/')
        ->assertOk()
        ->assertJson(['name' => 'Kassa API', 'api' => '/api/v1']);
});

it('expose le contrôle de santé Laravel', function () {
    $this->get('/up')->assertOk();
});

it('répond en JSON aux routes API inconnues', function () {
    $this->getJson('/api/v1/inexistant')
        ->assertNotFound()
        ->assertHeader('content-type', 'application/json');
});
