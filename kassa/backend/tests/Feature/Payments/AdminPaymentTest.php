<?php

use App\Domain\Payment\PaymentSimulator;
use App\Enums\AdminPermission;
use App\Enums\PaymentStatus;
use App\Http\Middleware\EnsureAdminPermission;
use App\Models\AdminRole;
use App\Models\AuditLog;
use App\Models\BlockchainTransfer;
use App\Models\ReconciliationCase;
use App\Models\User;

require_once __DIR__.'/helpers.php';

function payStaff(string $role): User
{
    $definition = AdminPermission::roles()[$role];
    $adminRole = AdminRole::firstOrCreate(['key' => $role], ['name' => $definition['name'], 'permissions' => $definition['permissions']]);
    $user = User::factory()->create();
    $user->forceFill([
        'is_staff' => true,
        'admin_role_id' => $adminRole->id,
        'two_factor_secret' => encrypt('secret'),
        'two_factor_confirmed_at' => now(),
    ])->save();

    return $user->fresh();
}

beforeEach(function () {
    if (! class_exists(EnsureAdminPermission::class)) {
        $this->markTestSkipped('Middleware d\'administration absent.');
    }
});

it('résout un paiement tardif avec motif, audit et sans toucher au transfert', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'late');
    $case = ReconciliationCase::sole();
    $transferBefore = BlockchainTransfer::sole()->only(['amount', 'from_address', 'to_address', 'tx_hash', 'finality']);
    $this->actingAs(payStaff('operations'));

    $this->postJson("/api/admin/reconciliation-cases/{$case->id}/resolve", ['payment_request_id' => $request->id])
        ->assertUnprocessable()->assertJsonValidationErrors('reason');

    $this->postJson("/api/admin/reconciliation-cases/{$case->id}/resolve", ['payment_request_id' => $request->id, 'reason' => 'Client a payé 2 min après expiration, confirmé par e-mail.'])
        ->assertOk()->assertJsonPath('data.status', 'resolved');

    expect($request->fresh()->status)->toBe(PaymentStatus::Confirmed)
        ->and($request->payments()->sole()->attribution)->toBe('manual')
        ->and(BlockchainTransfer::sole()->only(['amount', 'from_address', 'to_address', 'tx_hash', 'finality']))->toBe($transferBefore)
        ->and(AuditLog::where('action', 'reconciliation.resolved')->sole()->reason)->toContain('après expiration');

    $this->postJson("/api/admin/reconciliation-cases/{$case->id}/resolve", ['payment_request_id' => null, 'reason' => 'Doublon de traitement'])
        ->assertConflict();
});

it('corrige un statut en vérification manuelle uniquement', function () {
    [, $business] = merchant();
    $late = payCreate($business, '10');
    app(PaymentSimulator::class)->run($late, 'late');
    $pending = payCreate($business, '20');
    $this->actingAs(payStaff('operations'));

    $this->postJson("/api/admin/payment-requests/{$pending->id}/correct-status", ['status' => 'confirmed', 'reason' => 'Test non autorisé'])
        ->assertConflict();
    $this->postJson("/api/admin/payment-requests/{$late->id}/correct-status", ['status' => 'expired', 'reason' => 'Fonds remboursés par le commerçant hors Kassa.'])
        ->assertOk()->assertJsonPath('data.status', 'expired');
    expect(AuditLog::where('action', 'payment.status_corrected')->count())->toBe(1);
});

it('applique les permissions administratives', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'late');
    $case = ReconciliationCase::sole();

    $this->actingAs(payStaff('support'));
    $this->getJson('/api/admin/payments?q='.$request->reference)->assertOk()->assertJsonPath('data.0.id', $request->id)
        ->assertJsonStructure(['provider_health' => ['configured', 'degraded']]);
    $this->getJson('/api/admin/reconciliation-cases')->assertOk()->assertJsonPath('data.0.kind', 'late_payment');
    $this->postJson("/api/admin/reconciliation-cases/{$case->id}/resolve", ['payment_request_id' => null, 'reason' => 'Tentative support'])->assertForbidden();

    [$merchantUser] = payOtherMerchant();
    $this->actingAs($merchantUser);
    $this->getJson('/api/admin/payments')->assertForbidden();
});

it('recherche par hash et détaille les événements reçus', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    $result = app(PaymentSimulator::class)->run($request, 'exact');
    $this->actingAs(payStaff('read_only'));

    $this->getJson('/api/admin/payments?q='.$result['tx_hash'])->assertOk()->assertJsonCount(1, 'data');
    $this->getJson('/api/admin/payments/'.$request->id)->assertOk()
        ->assertJsonPath('data.payments.0.transfer.tx_hash', $result['tx_hash'])
        ->assertJsonCount(1, 'blockchain_events');
});
