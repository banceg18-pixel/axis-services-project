<?php

namespace Tests\Feature\Accounts\Support;

use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Wallet\TronAddress;
use App\Models\BlockchainTransfer;

/** Double de test du vérificateur blockchain (implémenté par le module paiements). */
final class FakeTransferVerifier implements VerifiesTransfers
{
    /** @var array<string, array<string, mixed>> */
    public array $trxTransfers = [];

    public bool $unavailable = false;

    /** Déclare un transfert TRX observable on-chain (simulé). */
    public function addTrx(string $txHash, TronAddress $from, TronAddress $to, int $amountSun, string $finality = 'solidified', ?\DateTimeInterface $at = null, string $status = 'success'): void
    {
        $this->trxTransfers[$txHash] = compact('from', 'to', 'amountSun', 'finality', 'at', 'status');
    }

    public function verifyUsdtTransfer(string $txHash, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        return null;
    }

    public function verifyTrxTransfer(string $txHash, TronAddress $from, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        if ($this->unavailable) {
            throw new ProviderUnavailable('Fournisseur indisponible (test).');
        }

        $t = $this->trxTransfers[$txHash] ?? null;
        if ($t === null || ! $t['from']->equals($from) || ! $t['to']->equals($to)) {
            return null;
        }

        return BlockchainTransfer::firstOrCreate(
            ['network' => 'tron-mainnet', 'tx_hash' => $txHash, 'log_index' => 0],
            [
                'kind' => 'trx', 'from_address' => $from->base58, 'to_address' => $to->base58,
                'amount' => (string) $t['amountSun'], 'block_number' => 1, 'block_timestamp' => $t['at'] ?? now(),
                'tx_status' => $t['status'], 'finality' => $t['finality'], 'verified_at' => now(),
                'verification_source' => 'fake', 'is_simulated' => true,
            ],
        );
    }
}
