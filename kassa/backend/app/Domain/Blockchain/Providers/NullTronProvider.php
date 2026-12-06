<?php

namespace App\Domain\Blockchain\Providers;

use App\Domain\Blockchain\Data\TransactionInfo;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\TronProvider;
use App\Domain\Wallet\TronAddress;
use Carbon\CarbonImmutable;

/** Aucun fournisseur configuré : rien ne peut être détecté ni confirmé. */
final class NullTronProvider implements TronProvider
{
    public function name(): string
    {
        return 'null';
    }

    public function incomingTransferCandidates(TronAddress $address, ?string $usdtContractHex, CarbonImmutable $since): array
    {
        throw new ProviderUnavailable('Surveillance blockchain non configurée.');
    }

    public function transactionInfo(string $txHash): ?TransactionInfo
    {
        throw new ProviderUnavailable('Surveillance blockchain non configurée.');
    }

    public function latestSolidifiedBlock(): int
    {
        throw new ProviderUnavailable('Surveillance blockchain non configurée.');
    }
}
