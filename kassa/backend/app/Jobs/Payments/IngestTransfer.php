<?php

namespace App\Jobs\Payments;

use App\Domain\Payment\TransferIngestor;
use App\Domain\Wallet\TronAddress;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Ingestion asynchrone d'une transaction signalée (webhook fournisseur). Retenté si le fournisseur est indisponible. */
final class IngestTransfer implements ShouldQueue
{
    use Queueable;

    public int $tries = 6;

    public function __construct(
        public readonly string $txHash,
        public readonly string $to,
        public readonly string $mode,
        public readonly string $source = 'provider_webhook',
    ) {}

    /** @return list<int> */
    public function backoff(): array
    {
        return [1, 4, 16, 60, 300];
    }

    public function handle(TransferIngestor $ingestor): void
    {
        $ingestor->ingest($this->txHash, TronAddress::fromBase58($this->to), $this->mode, $this->source);
    }
}
