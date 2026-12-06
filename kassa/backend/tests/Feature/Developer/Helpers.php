<?php

use App\Domain\Admin\StaffService;
use App\Domain\Developer\ApiKeyService;
use App\Enums\PaymentStatus;
use App\Models\AdminRole;
use App\Models\ApiKey;
use App\Models\Business;
use App\Models\PaymentRequest;
use App\Models\User;
use App\Models\WalletAddress;
use Illuminate\Support\Str;

/** Crée une clé API et renvoie [clé, valeur complète]. */
function devApiKey(Business $business, User $user, string $mode = 'test', ?array $scopes = null): array
{
    return app(ApiKeyService::class)->create($business, $user, 'Clé de test', $mode, $scopes ?? config('kassa_developer.api_keys.scopes'));
}

function devBearer(string $plain): array
{
    return ['Authorization' => 'Bearer '.$plain];
}

/** Demande de paiement minimale pour déclencher des événements (sans passer par le module paiements). */
function devPaymentRequest(Business $business, WalletAddress $wallet, string $mode = 'test', PaymentStatus $status = PaymentStatus::Pending): PaymentRequest
{
    return PaymentRequest::create([
        'business_id' => $business->id,
        'wallet_address_id' => $wallet->id,
        'reference' => Str::random(22),
        'mode' => $mode,
        'merchant_order_ref' => 'CMD-1',
        'amount_requested' => '100000000',
        'amount_expected' => '100004200',
        'amount_received' => '0',
        'status' => $status,
        'expires_at' => now()->addMinutes(30),
        'grace_until' => now()->addHours(72),
    ]);
}

/** Membre du staff avec rôle et 2FA confirmée (ou non). */
function devStaff(string $role = 'super_admin', bool $twoFactor = true): User
{
    StaffService::ensureRoles();
    $user = User::factory()->create();
    $user->forceFill([
        'is_staff' => true,
        'admin_role_id' => AdminRole::where('key', $role)->value('id'),
        'two_factor_secret' => $twoFactor ? encrypt('SECRET') : null,
        'two_factor_confirmed_at' => $twoFactor ? now() : null,
    ])->save();

    return $user->refresh();
}

function devRefreshKey(ApiKey $key): ApiKey
{
    return $key->refresh();
}
