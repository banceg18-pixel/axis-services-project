<?php

namespace App\Domain\Blockchain;

use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\Data\TransactionInfo;
use App\Domain\Wallet\TronAddress;
use App\Models\BlockchainTransfer;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;
use Illuminate\Database\UniqueConstraintViolationException;
use InvalidArgumentException;

/**
 * Vérification indépendante d'une transaction auprès du fournisseur (docs/BLOCKCHAIN_DESIGN.md §6.2) :
 * réseau, type TriggerSmartContract, résultat SUCCESS, log émis par le contrat USDT configuré, topic
 * Transfer, destinataire attendu, montant uint256, finalité. Le transfert vérifié est enregistré de
 * façon idempotente (unicité réseau + hash + index de log). Un TRX natif n'est jamais un paiement USDT.
 */
final class TransferVerifier implements VerifiesTransfers
{
    /** keccak256("Transfer(address,address,uint256)") */
    public const TRANSFER_TOPIC = 'ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

    public function __construct(private readonly ProviderRegistry $providers) {}

    public function verifyUsdtTransfer(string $txHash, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        return $this->verifyUsdtTransfers($txHash, $to, $mode)[0] ?? null;
    }

    /**
     * Tous les transferts USDT vers $to contenus dans la transaction (une transaction peut en émettre plusieurs).
     *
     * @return list<BlockchainTransfer>
     */
    public function verifyUsdtTransfers(string $txHash, TronAddress $to, string $mode): array
    {
        $txHash = $this->normalizeHash($txHash);
        if ($txHash === null) {
            return [];
        }

        $provider = $this->providers->forMode($mode);
        $info = $provider->transactionInfo($txHash);
        if (! $this->isAcceptable($info, $mode) || $info->contractType !== 'TriggerSmartContract' || ! $info->success) {
            return [];
        }

        $contract = substr($this->providers->usdtContractHex($mode), 2);
        $finality = $this->finality($info, $provider);
        $transfers = [];

        foreach ($info->logs as $index => $log) {
            $decoded = $this->decodeTransferLog($log, $contract);
            if ($decoded === null || ! $decoded['to']->equals($to)) {
                continue;
            }

            $transfers[] = $this->persist($info, $index, [
                'kind' => 'trc20',
                'contract_address' => TronAddress::fromHex($contract)->base58,
                'from_address' => $decoded['from']->base58,
                'to_address' => $decoded['to']->base58,
                'amount' => (string) $decoded['amount'],
            ], $finality, $provider->name());
        }

        return $transfers;
    }

    public function verifyTrxTransfer(string $txHash, TronAddress $from, TronAddress $to, string $mode): ?BlockchainTransfer
    {
        $txHash = $this->normalizeHash($txHash);
        if ($txHash === null) {
            return null;
        }

        $provider = $this->providers->forMode($mode);
        $info = $provider->transactionInfo($txHash);
        if (! $this->isAcceptable($info, $mode) || $info->contractType !== 'TransferContract' || ! $info->success || $info->trx === null) {
            return null;
        }

        try {
            $txFrom = TronAddress::fromHex($info->trx['from']);
            $txTo = TronAddress::fromHex($info->trx['to']);
        } catch (InvalidArgumentException) {
            return null;
        }
        if (! $txFrom->equals($from) || ! $txTo->equals($to)) {
            return null;
        }

        return $this->persist($info, 0, [
            'kind' => 'trx',
            'contract_address' => null,
            'from_address' => $txFrom->base58,
            'to_address' => $txTo->base58,
            'amount' => $info->trx['amount_sun'],
        ], $this->finality($info, $provider), $provider->name());
    }

    /**
     * Revérifie un transfert déjà enregistré (progression de la finalité, annulation éventuelle).
     * Ne modifie jamais montant, émetteur ni destinataire.
     */
    public function refresh(BlockchainTransfer $transfer): BlockchainTransfer
    {
        $mode = $transfer->is_simulated ? 'test' : 'live';
        $provider = $this->providers->forMode($mode);
        $info = $provider->transactionInfo($transfer->tx_hash);
        if ($info === null) {
            return $transfer; // pas (encore) visible : le délai de solidification tranchera
        }

        $stillValid = $info->success && ($transfer->kind === 'trx' || $this->logStillPresent($info, $transfer, $mode));
        $transfer->update([
            'tx_status' => $stillValid ? 'success' : 'reverted',
            'finality' => $this->finality($info, $provider),
            'block_number' => $info->blockNumber,
            'block_timestamp' => $this->blockTime($info),
            'verified_at' => now(),
        ]);

        return $transfer;
    }

    private function isAcceptable(?TransactionInfo $info, string $mode): bool
    {
        return $info !== null
            && $info->simulated === ($mode === 'test')
            && $info->network === config('kassa.tron.network');
    }

    /** @return array{from: TronAddress, to: TronAddress, amount: BigInteger}|null */
    private function decodeTransferLog(array $log, string $contract): ?array
    {
        $address = strtolower((string) ($log['address'] ?? ''));
        if (strlen($address) === 42 && str_starts_with($address, '41')) {
            $address = substr($address, 2);
        }
        if ($address !== $contract) {
            return null; // émis par un autre contrat : faux token
        }

        $topics = $log['topics'] ?? [];
        if (count($topics) < 3 || strtolower(preg_replace('/^0x/', '', $topics[0])) !== self::TRANSFER_TOPIC) {
            return null;
        }

        $data = preg_replace('/^0x/', '', (string) ($log['data'] ?? ''));
        if ($data === '' || ! ctype_xdigit($data)) {
            return null;
        }

        try {
            $amount = BigInteger::fromBase($data, 16);

            return $amount->isPositive()
                ? ['from' => TronAddress::fromHex($topics[1]), 'to' => TronAddress::fromHex($topics[2]), 'amount' => $amount]
                : null;
        } catch (InvalidArgumentException) {
            return null;
        }
    }

    private function logStillPresent(TransactionInfo $info, BlockchainTransfer $transfer, string $mode): bool
    {
        $log = $info->logs[$transfer->log_index] ?? null;
        $decoded = $log ? $this->decodeTransferLog($log, substr($this->providers->usdtContractHex($mode), 2)) : null;

        return $decoded !== null
            && $decoded['to']->base58 === $transfer->to_address
            && (string) $decoded['amount'] === (string) $transfer->amount;
    }

    private function finality(TransactionInfo $info, TronProvider $provider): string
    {
        if (! $info->solidified) {
            return 'included';
        }

        $extra = (int) config('kassa.tron.confirmation.extra_blocks', 0);
        if ($extra > 0 && $info->blockNumber !== null && $provider->latestSolidifiedBlock() - $info->blockNumber < $extra) {
            return 'included';
        }

        return 'solidified';
    }

    private function persist(TransactionInfo $info, int $logIndex, array $attributes, string $finality, string $source): BlockchainTransfer
    {
        $keys = ['network' => $info->network, 'tx_hash' => $info->txHash, 'log_index' => $logIndex];
        $values = $attributes + [
            'block_number' => $info->blockNumber,
            'block_timestamp' => $this->blockTime($info),
            'tx_status' => 'success',
            'finality' => $finality,
            'verified_at' => now(),
            'verification_source' => $source,
            'is_simulated' => $info->simulated,
        ];

        $existing = BlockchainTransfer::where($keys)->first();
        if ($existing) {
            // Idempotent : seules la finalité et la date de vérification progressent.
            if ($existing->finality !== 'solidified') {
                $existing->update(['finality' => $finality, 'block_number' => $info->blockNumber, 'verified_at' => now()]);
            }

            return $existing;
        }

        try {
            return BlockchainTransfer::create($keys + $values);
        } catch (UniqueConstraintViolationException) {
            return BlockchainTransfer::where($keys)->firstOrFail();
        }
    }

    private function blockTime(TransactionInfo $info): ?CarbonImmutable
    {
        return $info->blockTimestampMs ? CarbonImmutable::createFromTimestampMs($info->blockTimestampMs) : null;
    }

    private function normalizeHash(string $txHash): ?string
    {
        $txHash = strtolower(trim($txHash));

        return preg_match('/^(sim_)?[0-9a-f]{60,64}$/', $txHash) ? $txHash : null;
    }
}
