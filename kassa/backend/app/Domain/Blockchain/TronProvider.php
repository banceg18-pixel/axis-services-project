<?php

namespace App\Domain\Blockchain;

use App\Domain\Blockchain\Data\TransactionInfo;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Wallet\TronAddress;
use Carbon\CarbonImmutable;

/**
 * Accès au réseau TRON. Les listes ne servent qu'à trouver des candidats : toute transaction
 * est ensuite revérifiée via transactionInfo() par TransferVerifier.
 */
interface TronProvider
{
    public function name(): string;

    /**
     * Hashs des transactions susceptibles de contenir un transfert USDT entrant vers $address depuis $since.
     *
     * @return list<string>
     *
     * @throws ProviderUnavailable
     */
    public function incomingTransferCandidates(TronAddress $address, ?string $usdtContractHex, CarbonImmutable $since): array;

    /**
     * Transaction normalisée ; null si introuvable (ni dans un bloc, ni solidifiée).
     *
     * @throws ProviderUnavailable
     */
    public function transactionInfo(string $txHash): ?TransactionInfo;

    /** @throws ProviderUnavailable */
    public function latestSolidifiedBlock(): int;
}
