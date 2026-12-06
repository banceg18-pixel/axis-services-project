<?php

use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\TronAddress;
use App\Enums\AdminPermission;
use App\Enums\PaymentStatus;
use App\Models\AdminRole;
use App\Models\BlockchainTransfer;
use App\Models\Business;
use App\Models\PaymentRequest;
use App\Models\PlatformSetting;
use App\Models\User;
use App\Models\WalletAddress;
use Illuminate\Support\Str;

/** Adresse de réception des commissions de test (dérivée d'octets fixes, n'appartient à personne). */
function kassaCollectionAddress(): string
{
    return TronAddress::fromHex('41'.str_repeat('ab', 20))->base58;
}

function configureCollectionAddress(): void
{
    PlatformSetting::updateOrCreate(['key' => PlatformSettings::FEE_COLLECTION_ADDRESS], ['value' => ['v' => kassaCollectionAddress()]]);
}

function billingPolicy(array $overrides): void
{
    PlatformSetting::updateOrCreate(['key' => PlatformSettings::BILLING_POLICY], ['value' => ['v' => $overrides]]);
}

/** Demande de paiement directement en base (le module Paiements n'est pas exercé ici). */
function confirmedPayment(Business $business, WalletAddress $wallet, string $requested, array $overrides = []): PaymentRequest
{
    static $suffix = 0;
    $suffix++;

    return PaymentRequest::create(array_merge([
        'business_id' => $business->id,
        'wallet_address_id' => $wallet->id,
        'reference' => 'ref_'.Str::random(20),
        'mode' => 'live',
        'amount_requested' => $requested,
        'amount_expected' => (string) ((int) $requested + $suffix * 100),
        'amount_received' => (string) ((int) $requested + $suffix * 100),
        'status' => PaymentStatus::Confirmed,
        'expires_at' => now()->addHour(),
        'grace_until' => now()->addDays(3),
        'confirmed_at' => now(),
    ], $overrides));
}

function settlementTransfer(string $hash, string $from, string $amount, string $finality = 'solidified', string $mode = 'live'): BlockchainTransfer
{
    return BlockchainTransfer::create([
        'network' => 'tron-mainnet',
        'kind' => 'trc20',
        'tx_hash' => $hash,
        'log_index' => 0,
        'contract_address' => null,
        'from_address' => $from,
        'to_address' => kassaCollectionAddress(),
        'amount' => $amount,
        'block_number' => 1000,
        'block_timestamp' => now(),
        'tx_status' => 'success',
        'finality' => $finality,
        'verified_at' => now(),
        'verification_source' => 'test',
        'is_simulated' => $mode === 'test',
    ]);
}

/** Vérificateur blockchain simulé : hash → transfert, null (introuvable) ou 'unavailable'. */
final class FakeTransferVerifier implements VerifiesTransfers
{
    /** @var array<string, BlockchainTransfer|string|null> */
    public array $results = [];

    public int $calls = 0;

    public function verifyUsdtTransfer(string $txHash, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        $this->calls++;
        $result = $this->results[$txHash] ?? null;
        if ($result === 'unavailable') {
            throw new ProviderUnavailable('Fournisseur indisponible (test).');
        }

        return $result instanceof BlockchainTransfer && $result->to_address === $to->base58 ? $result : null;
    }

    public function verifyTrxTransfer(string $txHash, TronAddress $from, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        return null;
    }
}

function fakeVerifier(): FakeTransferVerifier
{
    $fake = new FakeTransferVerifier;
    app()->instance(VerifiesTransfers::class, $fake);

    return $fake;
}

/** Membre du staff avec 2FA confirmée et le rôle donné. */
function staff(string $role = 'super_admin'): User
{
    $definition = AdminPermission::roles()[$role];
    $adminRole = AdminRole::firstOrCreate(['key' => $role], ['name' => $definition['name'], 'permissions' => $definition['permissions']]);

    $user = User::factory()->create();
    $user->forceFill([
        'is_staff' => true,
        'admin_role_id' => $adminRole->id,
        'two_factor_secret' => encrypt('TESTSECRET'),
        'two_factor_recovery_codes' => encrypt(json_encode([])),
        'two_factor_confirmed_at' => now(),
    ])->save();

    return $user->fresh();
}

const LIVE = ['X-Kassa-Mode' => 'live'];
