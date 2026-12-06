<?php

namespace App\Domain\Payment;

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\ProviderRegistry;
use App\Domain\Blockchain\TransferVerifier;
use App\Domain\Wallet\TronAddress;
use App\Enums\PaymentStatus;
use App\Models\BlockchainEvent;
use App\Models\PaymentRequest;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Log;

/**
 * Ingestion des transactions candidates (polling, webhook fournisseur, réconciliation, simulateur) :
 * déduplication par événement, vérification indépendante, attribution. Idempotent.
 */
final class TransferIngestor
{
    public function __construct(
        private readonly ProviderRegistry $providers,
        private readonly TransferVerifier $verifier,
        private readonly PaymentMatcher $matcher,
        private readonly PaymentProgress $progress,
    ) {}

    /**
     * @return array{status: string, results: list<array>}
     *
     * @throws ProviderUnavailable
     */
    public function ingest(string $txHash, TronAddress $to, string $mode, string $source, array $payload = []): array
    {
        $txHash = strtolower(trim($txHash));
        $key = "{$mode}:{$txHash}:{$to->hex}";

        try {
            $event = BlockchainEvent::firstOrCreate(['dedupe_key' => $key], [
                'source' => $source,
                'payload' => $payload + ['tx_hash' => $txHash, 'to' => $to->base58, 'mode' => $mode],
                'received_at' => now(),
            ]);
        } catch (UniqueConstraintViolationException) {
            $event = BlockchainEvent::where('dedupe_key', $key)->firstOrFail();
        }

        if ($event->processed_at !== null) {
            return ['status' => 'duplicate', 'results' => []];
        }

        try {
            $transfers = $this->verifier->verifyUsdtTransfers($txHash, $to, $mode);
            if ($transfers === [] && $this->providers->forMode($mode)->transactionInfo($txHash) === null) {
                // Pas encore visible : l'événement reste à traiter, la réconciliation le reprendra.
                $event->update(['error' => 'Transaction introuvable pour le moment.']);

                return ['status' => 'not_found', 'results' => []];
            }
        } catch (ProviderUnavailable $e) {
            $event->update(['error' => mb_substr($e->getMessage(), 0, 500)]);
            throw $e;
        }

        $results = array_map(fn ($transfer) => $this->matcher->match($transfer), $transfers);
        $event->update(['processed_at' => now(), 'error' => null]);

        return ['status' => $transfers === [] ? 'rejected' : 'processed', 'results' => $results];
    }

    /**
     * Recherche des transferts entrants sur une adresse depuis $since (polling / réconciliation).
     *
     * @throws ProviderUnavailable
     */
    public function pollAddress(TronAddress $address, string $mode, CarbonImmutable $since, string $source = 'poll'): int
    {
        $contract = $mode === 'live' ? $this->providers->usdtContractHex('live') : null;
        $hashes = $this->providers->forMode($mode)->incomingTransferCandidates($address, $contract, $since);

        foreach ($hashes as $hash) {
            $this->ingest($hash, $address, $mode, $source);
        }

        return count($hashes);
    }

    /** Fait progresser la finalité des transferts en cours d'une demande puis réévalue son statut. */
    public function advance(PaymentRequest $request): PaymentRequest
    {
        $request->load('payments.blockchainTransfer');
        foreach ($request->payments as $payment) {
            $transfer = $payment->blockchainTransfer;
            if ($transfer->tx_status === 'success' && $transfer->finality !== 'solidified') {
                try {
                    $this->verifier->refresh($transfer);
                } catch (ProviderUnavailable $e) {
                    Log::warning('Finalité non vérifiable : fournisseur indisponible.', ['tx_hash' => $transfer->tx_hash, 'error' => $e->getMessage()]);
                }
            }
        }

        return $this->progress->evaluate($request->fresh());
    }

    /** Demandes à faire progresser par le job de finalité. */
    public function inFlight(): Builder
    {
        return PaymentRequest::whereIn('status', [PaymentStatus::Detected, PaymentStatus::Confirming]);
    }
}
