<?php

namespace App\Domain\Blockchain\Providers;

use App\Domain\Blockchain\Data\TransactionInfo;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\TransferVerifier;
use App\Domain\Blockchain\TronProvider;
use App\Domain\Wallet\TronAddress;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;

/**
 * Blockchain simulée du mode test. Les transactions sont stockées en cache, leur hash commence
 * par « sim_ » et les transferts qui en résultent sont marqués is_simulated. Jamais disponible
 * en production (config kassa.simulator_enabled) ni pour le mode live.
 */
final class SimulatedTronProvider implements TronProvider
{
    /** Contrat « USDT » du simulateur : 20 octets ASCII « KASSA-SIMULATED-USDT », sans existence réelle. */
    public const USDT_CONTRACT_HEX = '414b415353412d53494d554c415445442d55534454';

    /** Autre contrat simulé, pour le scénario « mauvais token ». */
    public const OTHER_TOKEN_CONTRACT_HEX = '414b415353412d53494d554c415445442d46414b45';

    private const PREFIX = 'kassa:sim:';

    public function __construct()
    {
        if (! self::isEnabled()) {
            throw new ProviderUnavailable('Le simulateur de transactions est désactivé.');
        }
    }

    public static function isEnabled(): bool
    {
        return (bool) config('kassa.simulator_enabled') && ! app()->isProduction();
    }

    public function name(): string
    {
        return 'simulated';
    }

    /** Transfert USDT (ou autre token) simulé. Retourne le hash. */
    public function injectTokenTransfer(TronAddress $from, TronAddress $to, BigInteger $units, bool $solidified = true, string $contractHex = self::USDT_CONTRACT_HEX, bool $revertsOnFinality = false, string $network = ''): string
    {
        $topic = fn (TronAddress $a) => str_repeat('0', 24).substr($a->hex, 2);

        return $this->store([
            'network' => $network ?: (string) config('kassa.tron.network'),
            'contract_type' => 'TriggerSmartContract',
            'success' => true,
            'reverts_on_finality' => $revertsOnFinality,
            'solidified' => $solidified,
            'to_hex' => $to->hex,
            'logs' => [[
                'address' => substr($contractHex, 2),
                'topics' => [TransferVerifier::TRANSFER_TOPIC, $topic($from), $topic($to)],
                'data' => str_pad($units->toBase(16), 64, '0', STR_PAD_LEFT),
            ]],
            'trx' => null,
        ]);
    }

    /** Transfert de TRX natif simulé (montant en sun). */
    public function injectTrxTransfer(TronAddress $from, TronAddress $to, BigInteger $sun, bool $solidified = true): string
    {
        return $this->store([
            'network' => (string) config('kassa.tron.network'),
            'contract_type' => 'TransferContract',
            'success' => true,
            'reverts_on_finality' => false,
            'solidified' => $solidified,
            'to_hex' => $to->hex,
            'logs' => [],
            'trx' => ['from' => $from->hex, 'to' => $to->hex, 'amount_sun' => (string) $sun],
        ]);
    }

    /** Fait passer une transaction en bloc solidifié (et l'annule si prévu par le scénario). */
    public function finalize(string $txHash): void
    {
        $tx = Cache::get(self::PREFIX.'tx:'.$txHash);
        if ($tx === null) {
            return;
        }
        $tx['solidified'] = true;
        if ($tx['reverts_on_finality']) {
            $tx['success'] = false;
            $tx['logs'] = []; // une transaction annulée n'émet aucun événement Transfer
        }
        Cache::forever(self::PREFIX.'tx:'.$txHash, $tx);
    }

    public function incomingTransferCandidates(TronAddress $address, ?string $usdtContractHex, CarbonImmutable $since): array
    {
        // Volontairement non filtré par contrat : le vérificateur doit écarter les mauvais tokens et le TRX natif.
        return array_values(array_filter(
            (array) Cache::get(self::PREFIX.'to:'.$address->hex, []),
            fn (string $hash) => (Cache::get(self::PREFIX.'tx:'.$hash)['block_timestamp_ms'] ?? 0) >= $since->getTimestampMs(),
        ));
    }

    public function transactionInfo(string $txHash): ?TransactionInfo
    {
        $tx = Cache::get(self::PREFIX.'tx:'.$txHash);
        if ($tx === null) {
            return null;
        }

        return new TransactionInfo(
            txHash: $txHash,
            network: $tx['network'],
            contractType: $tx['contract_type'],
            success: $tx['success'],
            solidified: $tx['solidified'],
            blockNumber: $tx['block_number'],
            blockTimestampMs: $tx['block_timestamp_ms'],
            logs: $tx['logs'],
            trx: $tx['trx'],
            simulated: true,
        );
    }

    public function latestSolidifiedBlock(): int
    {
        return (int) Cache::get(self::PREFIX.'block', 1000) + 1000;
    }

    private function store(array $tx): string
    {
        $hash = 'sim_'.bin2hex(random_bytes(30));
        $block = (int) Cache::increment(self::PREFIX.'block') ?: 1;
        $tx['block_number'] = 1000 + $block;
        $tx['block_timestamp_ms'] = (int) now()->getTimestampMs();

        Cache::forever(self::PREFIX.'tx:'.$hash, $tx);
        $index = (array) Cache::get(self::PREFIX.'to:'.$tx['to_hex'], []);
        $index[] = $hash;
        Cache::forever(self::PREFIX.'to:'.$tx['to_hex'], $index);

        return $hash;
    }
}
