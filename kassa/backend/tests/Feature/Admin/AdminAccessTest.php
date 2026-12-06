<?php

use App\Domain\Platform\PlatformSettings;
use App\Models\AuditLog;
use App\Models\User;

require_once __DIR__.'/../Developer/Helpers.php';

beforeEach(function () {
    [$this->merchantUser, $this->business] = merchant();
});

it('refuse l\'administration à un non-membre du staff', function () {
    $this->actingAs($this->merchantUser, 'sanctum')->getJson('/api/admin/overview')
        ->assertForbidden()->assertJsonPath('error.code', 'not_staff');
});

it('refuse l\'administration sans authentification', function () {
    $this->getJson('/api/admin/overview')->assertUnauthorized()->assertJsonPath('error.type', 'authentication_error');
});

it('exige la double authentification pour le staff', function () {
    $this->actingAs(devStaff('super_admin', twoFactor: false), 'sanctum')->getJson('/api/admin/overview')
        ->assertForbidden()->assertJsonPath('error.code', 'two_factor_required');
});

it('applique les permissions par rôle', function (string $role, string $method, string $uri, int $status) {
    $staff = devStaff($role);
    $uri = str_replace('{merchant}', $this->business->id, $uri);

    $this->actingAs($staff, 'sanctum')->json($method, $uri, ['reason' => 'Contrôle de permission'])->assertStatus($status);
})->with([
    'support peut consulter' => ['support', 'GET', '/api/admin/merchants', 200],
    'support ne peut pas suspendre' => ['support', 'POST', '/api/admin/merchants/{merchant}/suspend', 403],
    'opérations peut suspendre' => ['operations', 'POST', '/api/admin/merchants/{merchant}/suspend', 200],
    'finance ne gère pas le staff' => ['finance', 'GET', '/api/admin/staff', 403],
    'lecture seule voit l\'audit' => ['read_only', 'GET', '/api/admin/audit-logs', 200],
    'lecture seule ne suspend pas' => ['read_only', 'POST', '/api/admin/merchants/{merchant}/suspend', 403],
    'support ne voit pas l\'audit' => ['support', 'GET', '/api/admin/audit-logs', 403],
    'super admin gère le staff' => ['super_admin', 'GET', '/api/admin/staff', 200],
]);

it('refuse l\'accès hors de la liste d\'IP autorisées', function () {
    config(['kassa_developer.admin.ip_allowlist' => ['10.9.9.9']]);

    $this->actingAs(devStaff(), 'sanctum')->getJson('/api/admin/overview')
        ->assertForbidden()->assertJsonPath('error.code', 'ip_not_allowed');
});

it('suspend et réactive un commerçant avec un motif obligatoire et audité', function () {
    $this->actingAs(devStaff('operations'), 'sanctum');

    $this->postJson("/api/admin/merchants/{$this->business->id}/suspend", [])
        ->assertStatus(422)->assertJsonValidationErrors('reason');

    $this->postJson("/api/admin/merchants/{$this->business->id}/suspend", ['reason' => 'Factures impayées depuis 30 jours'])
        ->assertOk()->assertJsonPath('data.status', 'suspended');

    $audit = AuditLog::where('action', 'merchant.suspended')->sole();
    expect($audit->reason)->toBe('Factures impayées depuis 30 jours')
        ->and($audit->subject_id)->toBe($this->business->id)
        ->and($audit->actor_type)->toBe('admin');

    // La suspension ne supprime rien : l'adresse et l'entreprise sont intactes.
    expect($this->business->refresh()->walletAddresses()->count())->toBe(1);

    $this->postJson("/api/admin/merchants/{$this->business->id}/suspend", ['reason' => 'Doublon de suspension'])->assertStatus(409);

    $this->postJson("/api/admin/merchants/{$this->business->id}/reactivate", ['reason' => 'Règlement reçu et vérifié'])
        ->assertOk()->assertJsonPath('data.status', 'active');
    expect(AuditLog::where('action', 'merchant.reactivated')->exists())->toBeTrue();
});

it('affiche la vue d\'ensemble à partir des données réelles', function () {
    $this->actingAs(devStaff('read_only'), 'sanctum')->getJson('/api/admin/overview')
        ->assertOk()
        ->assertJsonPath('data.merchants.total', 1)
        ->assertJsonPath('data.merchants.active', 1)
        ->assertJsonPath('data.confirmed_volume.amount_units', '0')
        ->assertJsonPath('data.fees.collected.amount_units', '0')
        ->assertJsonStructure(['data' => ['health' => ['status', 'checks' => ['database', 'cache', 'queue', 'blockchain']]]]);
});

it('recherche un commerçant et affiche son détail', function () {
    $this->actingAs(devStaff('support'), 'sanctum');

    $this->getJson('/api/admin/merchants?search='.urlencode($this->merchantUser->email))
        ->assertOk()->assertJsonPath('data.0.id', $this->business->id);
    $this->getJson('/api/admin/merchants?search=inexistant')->assertOk()->assertJsonCount(0, 'data');

    $this->getJson("/api/admin/merchants/{$this->business->id}")
        ->assertOk()
        ->assertJsonPath('data.wallet_addresses.0.address', TEST_TRON_ADDRESS)
        ->assertJsonPath('data.members.0.email', $this->merchantUser->email);
});

it('filtre le journal d\'audit', function () {
    $this->actingAs(devStaff('operations'), 'sanctum');
    $this->postJson("/api/admin/merchants/{$this->business->id}/suspend", ['reason' => 'Contrôle anti-fraude'])->assertOk();

    $this->getJson('/api/admin/audit-logs?action=merchant.')->assertOk()
        ->assertJsonPath('data.0.action', 'merchant.suspended');
    $this->getJson('/api/admin/audit-logs?action=api_key.')->assertOk()->assertJsonCount(0, 'data');
});

it('gère le staff sans jamais retirer le dernier super administrateur', function () {
    $root = devStaff('super_admin');
    $this->actingAs($root, 'sanctum');

    $candidate = User::factory()->create();
    $this->postJson('/api/admin/staff', ['email' => $candidate->email, 'role' => 'support', 'reason' => 'Arrivée équipe support'])
        ->assertCreated()->assertJsonPath('data.role', 'support');
    $this->patchJson("/api/admin/staff/{$candidate->id}", ['role' => 'finance', 'reason' => 'Changement de poste'])
        ->assertOk()->assertJsonPath('data.role', 'finance');

    $this->patchJson("/api/admin/staff/{$root->id}", ['remove' => true, 'reason' => 'Départ du dernier admin'])
        ->assertStatus(422)->assertJsonValidationErrors('role');
    $this->patchJson("/api/admin/staff/{$root->id}", ['role' => 'support', 'reason' => 'Rétrogradation'])
        ->assertStatus(422);

    $this->patchJson("/api/admin/staff/{$candidate->id}", ['remove' => true, 'reason' => 'Départ de l\'équipe'])
        ->assertOk()->assertJsonPath('data.is_staff', false);
    expect(AuditLog::where('action', 'staff.revoked')->exists())->toBeTrue();
});

it('enregistre l\'adresse de vérification des portefeuilles après double saisie', function () {
    $this->actingAs(devStaff('super_admin'), 'sanctum');

    $this->putJson('/api/admin/settings/wallet-verification-address', ['address' => 'Tinvalide', 'address_confirmation' => 'Tinvalide', 'reason' => 'Configuration initiale'])
        ->assertStatus(422)->assertJsonValidationErrors('address');
    $this->putJson('/api/admin/settings/wallet-verification-address', ['address' => TEST_TRON_ADDRESS, 'address_confirmation' => 'autre', 'reason' => 'Configuration initiale'])
        ->assertStatus(422)->assertJsonValidationErrors('address_confirmation');
    $this->putJson('/api/admin/settings/wallet-verification-address', ['address' => TEST_TRON_ADDRESS, 'address_confirmation' => TEST_TRON_ADDRESS, 'reason' => 'Configuration initiale'])
        ->assertOk();

    expect(app(PlatformSettings::class)->get('wallet_verification_address'))->toBe(TEST_TRON_ADDRESS)
        ->and(AuditLog::where('action', 'platform_setting.updated')->exists())->toBeTrue();
});

it('expose une santé publique sans détails', function () {
    $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'degraded'])
        ->assertHeader('X-Request-Id');
})->skip(fn () => false);
