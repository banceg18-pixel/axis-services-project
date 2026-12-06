<?php

use App\Domain\Blockchain\Providers\SimulatedTronProvider;
use App\Domain\Payment\PaymentRequestService;
use App\Domain\Payment\TransferIngestor;
use App\Domain\Wallet\TronAddress;
use App\Models\Business;
use App\Models\PaymentRequest;
use Brick\Math\BigInteger;

// Aides partagées par les tests du module Paiements.

function payCreate(Business $business, string $amount = '100', string $mode = 'test', array $extra = []): PaymentRequest
{
    return app(PaymentRequestService::class)->create($business, $mode, ['amount' => $amount] + $extra, 'dashboard');
}

function paySim(): SimulatedTronProvider
{
    return app(SimulatedTronProvider::class);
}

function payRandomAddress(): TronAddress
{
    return TronAddress::fromHex('41'.bin2hex(random_bytes(20)));
}

function payWallet(PaymentRequest $request): TronAddress
{
    return TronAddress::fromBase58($request->walletAddress()->first()->address);
}

/** Injecte un transfert USDT simulé vers l'adresse de la demande puis l'ingère. */
function paySend(PaymentRequest $request, string|BigInteger $units, bool $solidified = true, array $options = []): string
{
    $to = $options['to'] ?? payWallet($request);
    $hash = paySim()->injectTokenTransfer(
        payRandomAddress(),
        $to,
        $units instanceof BigInteger ? $units : BigInteger::of($units),
        solidified: $solidified,
        contractHex: $options['contract'] ?? SimulatedTronProvider::USDT_CONTRACT_HEX,
        revertsOnFinality: $options['reverts'] ?? false,
        network: $options['network'] ?? '',
    );
    app(TransferIngestor::class)->ingest($hash, payWallet($request), 'test', 'test');

    return $hash;
}

/** Second commerçant indépendant (adresse différente). */
function payOtherMerchant(): array
{
    return merchant(address: TronAddress::fromHex('41'.str_repeat('7c', 20))->base58);
}
