<?php

namespace App\Domain\Blockchain;

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\Providers\NullTronProvider;
use App\Domain\Blockchain\Providers\SimulatedTronProvider;
use App\Domain\Blockchain\Providers\TronGridProvider;
use App\Domain\Wallet\TronAddress;

/**
 * Choix du fournisseur selon le mode : le mode test passe TOUJOURS par le simulateur,
 * le mode live JAMAIS (TronGrid si configuré, sinon aucun fournisseur).
 */
final class ProviderRegistry
{
    public function forMode(string $mode): TronProvider
    {
        if ($mode === 'test') {
            return app(SimulatedTronProvider::class);
        }
        if ($mode !== 'live') {
            throw new ProviderUnavailable("Mode inconnu : {$mode}.");
        }

        return match (config('kassa.tron.provider')) {
            'trongrid' => app(TronGridProvider::class),
            default => new NullTronProvider,
        };
    }

    /** Contrat USDT attendu (hex « 41… ») : configuré explicitement en live, contrat simulé en test. */
    public function usdtContractHex(string $mode): string
    {
        if ($mode === 'test') {
            return SimulatedTronProvider::USDT_CONTRACT_HEX;
        }

        $configured = config('kassa.tron.usdt_contract');
        if (! $configured) {
            throw new ProviderUnavailable('Contrat USDT non configuré (KASSA_USDT_CONTRACT).');
        }

        return TronAddress::fromBase58($configured)->hex;
    }

    /** Le mode peut-il surveiller la blockchain ? (live : fournisseur + contrat ; test : simulateur actif) */
    public function isOperational(string $mode): bool
    {
        return $mode === 'test' ? SimulatedTronProvider::isEnabled() : ProviderHealth::isConfigured();
    }
}
