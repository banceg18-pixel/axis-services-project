<?php

use App\Models\Business;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use PragmaRX\Google2FA\Google2FA;

function registrationPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Claire Martin',
        'email' => 'claire@example.test',
        'password' => 'motdepasse-solide-123',
        'password_confirmation' => 'motdepasse-solide-123',
        'business_name' => 'Atelier Moka',
        'terms' => true,
    ], $overrides);
}

it('inscrit un commerçant avec son entreprise et le rôle owner', function () {
    Notification::fake();

    $this->postJson('/api/auth/register', registrationPayload())->assertCreated();

    $user = User::where('email', 'claire@example.test')->firstOrFail();
    $business = $user->currentBusiness();
    expect($business->name)->toBe('Atelier Moka')
        ->and($user->membershipRole($business))->toBe('owner')
        ->and($user->is_staff)->toBeFalse();
    Notification::assertSentTo($user, VerifyEmail::class);
    $this->assertAuthenticatedAs($user);
});

it('nomme l\'entreprise par défaut quand aucun nom n\'est fourni', function () {
    $this->postJson('/api/auth/register', registrationPayload(['business_name' => null]))->assertCreated();

    expect(Business::first()->name)->toBe('Mon entreprise');
});

it('refuse l\'inscription sans acceptation des CGU ou avec un mot de passe court', function () {
    $this->postJson('/api/auth/register', registrationPayload(['terms' => false]))->assertUnprocessable()->assertJsonValidationErrors('terms');
    $this->postJson('/api/auth/register', registrationPayload(['password' => 'court', 'password_confirmation' => 'court']))
        ->assertUnprocessable()->assertJsonValidationErrors('password');

    expect(User::count())->toBe(0)->and(Business::count())->toBe(0);
});

it('ne permet pas de devenir administrateur par l\'inscription', function () {
    $this->postJson('/api/auth/register', registrationPayload(['is_staff' => true, 'admin_role_id' => 'x']))->assertCreated();

    expect(User::first()->is_staff)->toBeFalse()->and(User::first()->admin_role_id)->toBeNull();
});

it('connecte puis déconnecte un utilisateur', function () {
    [$user] = merchant(wallet: false);

    $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->assertJson(['two_factor' => false]);
    $this->assertAuthenticatedAs($user);
    $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.user.email', $user->email)->assertJsonPath('data.membership_role', 'owner');

    $this->postJson('/api/auth/logout')->assertNoContent();
    $this->assertGuest('web');
});

it('refuse un mauvais mot de passe', function () {
    [$user] = merchant(wallet: false);

    $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'mauvais'])->assertUnprocessable();
    $this->assertGuest();
});

it('limite les tentatives de connexion à 5 par minute', function () {
    [$user] = merchant(wallet: false);

    foreach (range(1, 5) as $i) {
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'mauvais'])->assertUnprocessable();
    }
    $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'password'])->assertTooManyRequests();
});

it('refuse l\'accès aux routes protégées sans session', function () {
    $this->getJson('/api/auth/me')->assertUnauthorized();
    $this->getJson('/api/dashboard/business')->assertUnauthorized();
    $this->getJson('/api/dashboard/wallets')->assertUnauthorized();
});

it('réinitialise le mot de passe avec un lien pointant vers le frontend', function () {
    Notification::fake();
    [$user] = merchant(wallet: false);

    $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();

    $token = null;
    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $n) use ($user, &$token) {
        $token = $n->token;

        return str_starts_with($n->toMail($user)->actionUrl, config('kassa.frontend_url').'/reset-password?token=');
    });

    $this->postJson('/api/auth/reset-password', [
        'token' => $token, 'email' => $user->email,
        'password' => 'nouveau-mot-de-passe-42', 'password_confirmation' => 'nouveau-mot-de-passe-42',
    ])->assertOk();

    $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'nouveau-mot-de-passe-42'])->assertOk();
});

it('refuse un jeton de réinitialisation invalide', function () {
    [$user] = merchant(wallet: false);

    $this->postJson('/api/auth/reset-password', [
        'token' => 'faux', 'email' => $user->email,
        'password' => 'nouveau-mot-de-passe-42', 'password_confirmation' => 'nouveau-mot-de-passe-42',
    ])->assertUnprocessable();
});

it('vérifie l\'adresse e-mail via le lien signé relatif', function () {
    $user = User::factory()->unverified()->create();
    $url = URL::temporarySignedRoute('kassa.verification.verify', now()->addHour(), ['id' => $user->id, 'hash' => sha1($user->email)], absolute: false);

    $this->actingAs($user)->getJson($url)->assertOk();

    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

it('refuse un lien de vérification falsifié ou d\'un autre compte', function () {
    $user = User::factory()->unverified()->create();
    $other = User::factory()->unverified()->create();

    $this->actingAs($user)->getJson("/api/auth/email/verify/{$user->id}/".sha1($user->email).'?signature=faux')->assertForbidden();

    $foreign = URL::temporarySignedRoute('kassa.verification.verify', now()->addHour(), ['id' => $other->id, 'hash' => sha1($other->email)], absolute: false);
    $this->actingAs($user)->getJson($foreign)->assertForbidden();

    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

it('crée un lien de vérification d\'e-mail vers le frontend', function () {
    $user = User::factory()->unverified()->create();

    $url = (new VerifyEmail)->toMail($user)->actionUrl;

    expect($url)->toStartWith(config('kassa.frontend_url').'/verify-email?url=');
});

it('active la double authentification puis l\'exige à la connexion', function () {
    [$user] = merchant(wallet: false);
    $this->actingAs($user);

    $this->postJson('/api/auth/user/confirm-password', ['password' => 'password'])->assertCreated();
    $this->postJson('/api/auth/user/two-factor-authentication')->assertOk();

    $secret = decrypt($user->fresh()->two_factor_secret);
    $google2fa = new Google2FA;
    $this->postJson('/api/auth/user/confirmed-two-factor-authentication', ['code' => $google2fa->getCurrentOtp($secret)])->assertOk();
    expect($user->fresh()->hasTwoFactorEnabled())->toBeTrue();

    $this->postJson('/api/auth/logout');
    $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->assertJson(['two_factor' => true]);
    $this->assertGuest('web');

    $this->postJson('/api/auth/two-factor-challenge', ['code' => '000000'])->assertUnprocessable();
    $this->assertGuest('web');

    // Fortify interdit de rejouer le code déjà utilisé pour la confirmation : on passe par un code de secours.
    $recoveryCode = $user->fresh()->recoveryCodes()[0];
    $this->postJson('/api/auth/two-factor-challenge', ['recovery_code' => $recoveryCode])->assertNoContent();
    $this->assertAuthenticatedAs($user);
    expect($user->fresh()->recoveryCodes())->not->toContain($recoveryCode);
});

it('signale au personnel sans 2FA qu\'elle est requise', function () {
    $staff = User::factory()->staff()->create()->fresh();

    expect($staff->requiresTwoFactorSetup())->toBeTrue();
    $this->actingAs($staff)->getJson('/api/auth/me')->assertJsonPath('data.user.requires_two_factor_setup', true);
});

it('gère les préférences de notification', function () {
    [$user] = merchant(wallet: false);

    $this->actingAs($user)->getJson('/api/auth/notification-preferences')->assertJsonPath('data.payment_confirmed', true);
    $this->putJson('/api/auth/notification-preferences', ['weekly_summary' => true, 'inconnu' => true])
        ->assertOk()->assertJsonPath('data.weekly_summary', true)->assertJsonMissingPath('data.inconnu');
    $this->putJson('/api/auth/notification-preferences', ['invoice_due' => 'peut-être'])->assertUnprocessable();
});

it('déconnecte les autres appareils après ré-authentification', function () {
    [$user] = merchant(wallet: false);
    $hash = $user->password;

    $this->actingAs($user)->postJson('/api/auth/logout-other-devices', ['password' => 'mauvais'])->assertUnprocessable();
    $this->postJson('/api/auth/logout-other-devices', ['password' => 'password'])->assertOk();

    expect($user->fresh()->password)->not->toBe($hash);
});
