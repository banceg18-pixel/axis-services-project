<?php

namespace App\Domain\Platform;

use App\Domain\Audit\AuditLogger;
use App\Domain\Wallet\TronAddress;
use App\Models\PlatformSetting;
use App\Models\User;
use InvalidArgumentException;

/**
 * Paramètres modifiables à chaud par un administrateur, audités. Aucune valeur par défaut
 * n'est inventée pour les adresses Kassa : tant qu'elles ne sont pas saisies, les fonctions
 * qui en dépendent sont désactivées.
 */
final class PlatformSettings
{
    /** Adresse TRON de réception des commissions (D-023, O-004). */
    public const FEE_COLLECTION_ADDRESS = 'fee_collection_address';

    /** Adresse TRON de réception des micro-transferts de preuve (D-009, O-005). */
    public const WALLET_VERIFICATION_ADDRESS = 'wallet_verification_address';

    /** Politique de facturation : cycle, échéance, minimum, relances, suspension. */
    public const BILLING_POLICY = 'billing_policy';

    private const ADDRESS_KEYS = [self::FEE_COLLECTION_ADDRESS, self::WALLET_VERIFICATION_ADDRESS];

    public function __construct(private readonly AuditLogger $audit) {}

    public function get(string $key, mixed $default = null): mixed
    {
        return PlatformSetting::find($key)?->value['v'] ?? $default;
    }

    public function address(string $key): ?TronAddress
    {
        $value = $this->get($key);

        return $value ? TronAddress::fromBase58($value) : null;
    }

    /**
     * Politique de facturation effective : valeurs initiales (config/kassa_billing.php)
     * remplacées clé par clé par celles saisies par un administrateur.
     *
     * @return array{cycle: string, due_days: int, minimum_units: string, reminder_offsets_days: list<int>, suspension_enabled: bool, suspension_after_days: int}
     */
    public function billingPolicy(): array
    {
        $policy = array_merge(config('kassa_billing.policy'), (array) $this->get(self::BILLING_POLICY, []));

        return [
            'cycle' => in_array($policy['cycle'], ['weekly', 'monthly'], true) ? $policy['cycle'] : 'monthly',
            'due_days' => (int) $policy['due_days'],
            'minimum_units' => (string) $policy['minimum_units'],
            'reminder_offsets_days' => array_values(array_map('intval', (array) $policy['reminder_offsets_days'])),
            'suspension_enabled' => (bool) $policy['suspension_enabled'],
            'suspension_after_days' => (int) $policy['suspension_after_days'],
        ];
    }

    public function set(string $key, mixed $value, User $by, string $reason): void
    {
        if (in_array($key, self::ADDRESS_KEYS, true) && ! TronAddress::isValid((string) $value)) {
            throw new InvalidArgumentException('Adresse TRON invalide.');
        }

        $before = $this->get($key);
        PlatformSetting::updateOrCreate(['key' => $key], ['value' => ['v' => $value], 'updated_by' => $by->id]);

        $this->audit->record('platform_setting.updated', null, $reason, ['key' => $key, 'value' => $before], ['key' => $key, 'value' => $value]);
    }
}
