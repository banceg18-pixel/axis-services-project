<?php

namespace App\Domain\Payment;

use App\Domain\Blockchain\Providers\SimulatedTronProvider;
use App\Domain\Wallet\TronAddress;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use InvalidArgumentException;

/**
 * Scénarios de paiement simulés (mode test uniquement), clairement identifiés : hash « sim_… »,
 * transferts is_simulated. Ils passent par exactement la même chaîne que la production :
 * vérification, attribution, finalité.
 */
final class PaymentSimulator
{
    public const SCENARIOS = ['exact', 'partial', 'over', 'late', 'duplicate', 'failed', 'wrong_token', 'wrong_recipient', 'trx_native'];

    public function __construct(
        private readonly TransferIngestor $ingestor,
        private readonly PaymentStateMachine $stateMachine,
    ) {}

    /** @return array{scenario: string, tx_hash: string, ingestion: list<array>} */
    public function run(PaymentRequest $request, string $scenario, ?string $actorId = null): array
    {
        if ($request->mode !== 'test') {
            throw new InvalidArgumentException('Simulation réservée au mode test.');
        }

        $chain = app(SimulatedTronProvider::class);
        $request->loadMissing('walletAddress');
        $wallet = TronAddress::fromBase58($request->walletAddress->address);
        $payer = $this->randomAddress();
        $remaining = BigInteger::of($request->amount_expected)->minus($request->amount_received);
        if (! $remaining->isPositive()) {
            $remaining = BigInteger::of($request->amount_expected);
        }

        $ingestions = [];
        $ingest = function (string $hash) use ($wallet, &$ingestions) {
            $ingestions[] = $this->ingestor->ingest($hash, $wallet, 'test', 'simulator', ['scenario' => true]);
        };

        switch ($scenario) {
            case 'exact':
            case 'duplicate':
                $hash = $chain->injectTokenTransfer($payer, $wallet, $remaining);
                $ingest($hash);
                if ($scenario === 'duplicate') {
                    $ingest($hash); // même événement reçu deux fois : doit être ignoré
                }
                break;
            case 'partial':
                $half = $remaining->dividedBy(2, RoundingMode::Down);
                $hash = $chain->injectTokenTransfer($payer, $wallet, $half->isPositive() ? $half : BigInteger::one());
                $ingest($hash);
                break;
            case 'over':
                $hash = $chain->injectTokenTransfer($payer, $wallet, $remaining->plus(1_000_000));
                $ingest($hash);
                break;
            case 'late':
                if ($request->status === PaymentStatus::Pending) {
                    $request->update(['expires_at' => now()->subSecond()]);
                    $this->stateMachine->transition($request, PaymentStatus::Expired, 'Simulation : expiration forcée.', 'user', $actorId);
                }
                $hash = $chain->injectTokenTransfer($payer, $wallet, BigInteger::of($request->amount_expected));
                $ingest($hash);
                break;
            case 'failed':
                $hash = $chain->injectTokenTransfer($payer, $wallet, $remaining, solidified: false, revertsOnFinality: true);
                $ingest($hash);
                $chain->finalize($hash);
                $this->ingestor->advance($request->fresh());
                break;
            case 'wrong_token':
                $hash = $chain->injectTokenTransfer($payer, $wallet, $remaining, contractHex: SimulatedTronProvider::OTHER_TOKEN_CONTRACT_HEX);
                $ingest($hash);
                break;
            case 'wrong_recipient':
                $hash = $chain->injectTokenTransfer($payer, $this->randomAddress(), $remaining);
                $ingest($hash); // observé sur notre adresse mais destiné à une autre : rejeté
                break;
            case 'trx_native':
                $hash = $chain->injectTrxTransfer($payer, $wallet, $remaining);
                $ingest($hash);
                break;
            default:
                throw new InvalidArgumentException("Scénario inconnu : {$scenario}.");
        }

        return ['scenario' => $scenario, 'tx_hash' => $hash, 'ingestion' => $ingestions];
    }

    private function randomAddress(): TronAddress
    {
        return TronAddress::fromHex('41'.bin2hex(random_bytes(20)));
    }
}
