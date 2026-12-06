<?php

namespace App\Domain\Blockchain\Data;

/**
 * Transaction TRON normalisée, indépendante du fournisseur.
 * Les adresses sont en hexadécimal « 41… » ; les montants en chaîne d'entiers.
 */
final class TransactionInfo
{
    /**
     * @param  list<array{address: string, topics: list<string>, data: string}>  $logs
     * @param  array{from: string, to: string, amount_sun: string}|null  $trx
     */
    public function __construct(
        public readonly string $txHash,
        public readonly string $network,
        public readonly string $contractType,   // TriggerSmartContract | TransferContract | …
        public readonly bool $success,
        public readonly bool $solidified,
        public readonly ?int $blockNumber,
        public readonly ?int $blockTimestampMs,
        public readonly array $logs = [],
        public readonly ?array $trx = null,
        public readonly bool $simulated = false,
    ) {}
}
