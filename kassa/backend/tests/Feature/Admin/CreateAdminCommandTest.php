<?php

use App\Models\AuditLog;
use App\Models\User;

it('crée un super administrateur de façon interactive', function () {
    $this->artisan('kassa:create-admin')
        ->expectsQuestion('Adresse e-mail', 'admin@kassa.test')
        ->expectsQuestion('Nom', 'Admin Kassa')
        ->expectsQuestion('Mot de passe (12 caractères minimum)', 'MotDePasse2026!')
        ->expectsQuestion('Confirmez le mot de passe', 'MotDePasse2026!')
        ->expectsOutputToContain('Administrateur admin@kassa.test prêt')
        ->doesntExpectOutputToContain('MotDePasse2026!')
        ->assertSuccessful();

    $user = User::where('email', 'admin@kassa.test')->sole();
    expect($user->is_staff)->toBeTrue()
        ->and($user->adminRole->key)->toBe('super_admin')
        ->and($user->password)->not->toBe('MotDePasse2026!')
        ->and(AuditLog::where('action', 'staff.created_via_cli')->exists())->toBeTrue();
});

it('refuse un mot de passe trop faible ou mal confirmé', function () {
    $this->artisan('kassa:create-admin')
        ->expectsQuestion('Adresse e-mail', 'admin@kassa.test')
        ->expectsQuestion('Nom', 'Admin')
        ->expectsQuestion('Mot de passe (12 caractères minimum)', 'court')
        ->expectsQuestion('Confirmez le mot de passe', 'court')
        ->assertFailed();

    $this->artisan('kassa:create-admin')
        ->expectsQuestion('Adresse e-mail', 'admin@kassa.test')
        ->expectsQuestion('Nom', 'Admin')
        ->expectsQuestion('Mot de passe (12 caractères minimum)', 'MotDePasse2026!')
        ->expectsQuestion('Confirmez le mot de passe', 'Different2026!')
        ->assertFailed();

    expect(User::where('email', 'admin@kassa.test')->exists())->toBeFalse();
});

it('refuse un e-mail déjà membre du staff', function () {
    $this->artisan('kassa:create-admin')
        ->expectsQuestion('Adresse e-mail', 'admin@kassa.test')
        ->expectsQuestion('Nom', 'Admin')
        ->expectsQuestion('Mot de passe (12 caractères minimum)', 'MotDePasse2026!')
        ->expectsQuestion('Confirmez le mot de passe', 'MotDePasse2026!')
        ->assertSuccessful();

    $this->artisan('kassa:create-admin')
        ->expectsQuestion('Adresse e-mail', 'admin@kassa.test')
        ->expectsOutputToContain('déjà partie de l\'équipe')
        ->assertFailed();
});

it('refuse un rôle inconnu', function () {
    $this->artisan('kassa:create-admin', ['--role' => 'dieu'])->assertFailed();
});
