<?php

namespace App\Domain\Blockchain;

use Illuminate\Support\Facades\Cache;

/**
 * État du fournisseur blockchain (mode live), mis à jour à chaque appel réseau.
 * Lu par la page de paiement (bandeau « vérification retardée ») et la console d'administration.
 */
final class ProviderHealth
{
    private const KEY = 'kassa:blockchain:health';

    public function recordSuccess(?int $latestSolidifiedBlock = null): void
    {
        $state = $this->state();
        $state['consecutive_failures'] = 0;
        $state['last_success_at'] = now()->toIso8601String();
        if ($latestSolidifiedBlock !== null) {
            $state['latest_solidified_block'] = $latestSolidifiedBlock;
        }
        Cache::forever(self::KEY, $state);
    }

    public function recordFailure(string $error): void
    {
        $state = $this->state();
        $state['consecutive_failures']++;
        $state['last_error'] = mb_substr($error, 0, 300);
        $state['last_error_at'] = now()->toIso8601String();
        Cache::forever(self::KEY, $state);
    }

    public function isDegraded(): bool
    {
        return ! self::isConfigured()
            || $this->state()['consecutive_failures'] >= (int) config('kassa_payments.degraded_after_failures', 3);
    }

    /** Fournisseur réel utilisable pour le mode live : TronGrid + contrat USDT configuré. */
    public static function isConfigured(): bool
    {
        return config('kassa.tron.provider') === 'trongrid' && filled(config('kassa.tron.usdt_contract'));
    }

    /**
     * @return array{configured: bool, provider: string, network: string, usdt_contract_configured: bool, degraded: bool,
     *               consecutive_failures: int, last_success_at: ?string, last_error: ?string, last_error_at: ?string, latest_solidified_block: ?int}
     */
    public function snapshot(): array
    {
        $state = $this->state();

        return [
            'configured' => self::isConfigured(),
            'provider' => (string) config('kassa.tron.provider'),
            'network' => (string) config('kassa.tron.network'),
            'usdt_contract_configured' => filled(config('kassa.tron.usdt_contract')),
            'degraded' => $this->isDegraded(),
            'consecutive_failures' => $state['consecutive_failures'],
            'last_success_at' => $state['last_success_at'],
            'last_error' => $state['last_error'],
            'last_error_at' => $state['last_error_at'],
            'latest_solidified_block' => $state['latest_solidified_block'],
        ];
    }

    private function state(): array
    {
        return array_merge([
            'consecutive_failures' => 0,
            'last_success_at' => null,
            'last_error' => null,
            'last_error_at' => null,
            'latest_solidified_block' => null,
        ], (array) Cache::get(self::KEY, []));
    }
}
