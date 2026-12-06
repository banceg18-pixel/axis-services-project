<?php

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\ProviderHealth;
use App\Domain\Blockchain\Providers\TronGridProvider;
use App\Domain\Blockchain\TransferVerifier;
use App\Domain\Payment\TransferIngestor;
use App\Domain\Wallet\TronAddress;
use App\Enums\PaymentStatus;
use App\Models\BlockchainEvent;
use App\Models\BlockchainTransfer;
use App\Models\Payment;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

require_once __DIR__.'/helpers.php';

// Réponses au format de l'API TronGrid (champs réels, valeurs de test).
const TG_CONTRACT_HEX = '41a614f803b6fd780986a42c78ec9c7f77e6ded13c';
const TG_TX = '6f3e2c1a9b8d7e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f';

beforeEach(function () {
    config([
        'kassa.tron.provider' => 'trongrid',
        'kassa.tron.network' => 'tron-mainnet',
        'kassa.tron.usdt_contract' => TronAddress::fromHex(TG_CONTRACT_HEX)->base58,
        'kassa_payments.trongrid.retry_ms' => [0, 0],
    ]);
});

function tgTopic(TronAddress $a): string
{
    return str_repeat('0', 24).substr($a->hex, 2);
}

/** Simule TronGrid : $txs[hash] = ['to' => TronAddress, 'amount' => units, 'solid' => bool, 'result' => SUCCESS|REVERT, 'contract' => hex, 'type' => …] */
function fakeTronGrid(array $txs, bool &$down = false): void
{
    Http::fake(function (Request $request) use ($txs, &$down) {
        if ($down) {
            return Http::response('Service Unavailable', 503);
        }
        $url = $request->url();
        $hash = $request->data()['value'] ?? null;
        $tx = $txs[$hash] ?? null;

        if (str_contains($url, '/v1/accounts/')) {
            return Http::response(['data' => array_map(fn ($h) => ['transaction_id' => $h, 'type' => 'Transfer'], array_keys($txs)), 'success' => true, 'meta' => ['page_size' => count($txs)]]);
        }
        if (str_contains($url, 'getnowblock')) {
            return Http::response(['block_header' => ['raw_data' => ['number' => 70000100]]]);
        }
        $solidEndpoint = str_contains($url, '/walletsolidity/');
        if ($tx === null || ($solidEndpoint && ! ($tx['solid'] ?? true))) {
            return Http::response([]);
        }
        if (str_contains($url, 'gettransactioninfobyid')) {
            if (($tx['type'] ?? 'TriggerSmartContract') === 'TransferContract') {
                return Http::response(['id' => $hash, 'blockNumber' => 70000000, 'blockTimeStamp' => now()->getTimestampMs(), 'receipt' => ['net_usage' => 268]]);
            }

            return Http::response([
                'id' => $hash,
                'fee' => 13844850,
                'blockNumber' => 70000000,
                'blockTimeStamp' => now()->getTimestampMs(),
                'contractResult' => [''],
                'contract_address' => $tx['contract'] ?? TG_CONTRACT_HEX,
                'receipt' => ['energy_usage_total' => 64285, 'result' => $tx['result'] ?? 'SUCCESS'],
                'log' => ($tx['result'] ?? 'SUCCESS') === 'SUCCESS' ? [[
                    'address' => substr($tx['contract'] ?? TG_CONTRACT_HEX, 2),
                    'topics' => [TransferVerifier::TRANSFER_TOPIC, tgTopic(payRandomAddress()), tgTopic($tx['to'])],
                    'data' => str_pad(BigInteger::of($tx['amount'])->toBase(16), 64, '0', STR_PAD_LEFT),
                ]] : [],
            ]);
        }
        if (str_contains($url, 'gettransactionbyid')) {
            $type = $tx['type'] ?? 'TriggerSmartContract';
            $value = $type === 'TransferContract'
                ? ['amount' => (int) $tx['amount'], 'owner_address' => payRandomAddress()->hex, 'to_address' => $tx['to']->hex]
                : ['data' => 'a9059cbb', 'owner_address' => payRandomAddress()->hex, 'contract_address' => $tx['contract'] ?? TG_CONTRACT_HEX];

            return Http::response(['ret' => [['contractRet' => $tx['result'] ?? 'SUCCESS']], 'txID' => $hash, 'raw_data' => ['contract' => [['parameter' => ['value' => $value, 'type_url' => 'type.googleapis.com/protocol.'.$type], 'type' => $type]]]]);
        }

        return Http::response(['Error' => 'unexpected '.$url], 404);
    });
}

it('détecte et confirme un paiement live via TronGrid', function () {
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    fakeTronGrid([TG_TX => ['to' => payWallet($request), 'amount' => $request->amount_expected]]);

    app(TransferIngestor::class)->pollAddress(payWallet($request), 'live', CarbonImmutable::now()->subHour());

    $transfer = BlockchainTransfer::sole();
    expect($request->fresh()->status)->toBe(PaymentStatus::Confirmed)
        ->and($transfer->is_simulated)->toBeFalse()
        ->and($transfer->verification_source)->toBe('trongrid')
        ->and($transfer->contract_address)->toBe(config('kassa.tron.usdt_contract'))
        ->and($transfer->finality)->toBe('solidified');
    Http::assertSent(fn (Request $r) => str_contains($r->url(), '/v1/accounts/'.payWallet($request)->base58.'/transactions/trc20')
        && str_contains($r->url(), 'only_to=true') && str_contains($r->url(), 'contract_address='));
});

it('reste en confirmation tant que la transaction n\'est pas solidifiée', function () {
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    fakeTronGrid([TG_TX => ['to' => payWallet($request), 'amount' => $request->amount_expected, 'solid' => false]]);

    app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'poll');

    expect($request->fresh()->status)->toBe(PaymentStatus::Confirming)
        ->and(BlockchainTransfer::sole()->finality)->toBe('included');
});

it('exige des blocs supplémentaires si configuré', function () {
    config(['kassa.tron.confirmation.extra_blocks' => 200]);
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    fakeTronGrid([TG_TX => ['to' => payWallet($request), 'amount' => $request->amount_expected]]);

    app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'poll');

    expect($request->fresh()->status)->toBe(PaymentStatus::Confirming); // 70000100 - 70000000 < 200
});

it('rejette un faux token, un TRX natif et une transaction annulée', function (array $tx) {
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    fakeTronGrid([TG_TX => $tx + ['to' => payWallet($request), 'amount' => $request->amount_expected]]);

    app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'poll');

    expect($request->fresh()->status)->toBe(PaymentStatus::Pending)
        ->and(Payment::count())->toBe(0)
        ->and(BlockchainEvent::sole()->processed_at)->not->toBeNull();
})->with([
    'faux token' => [['contract' => '41'.str_repeat('ee', 20)]],
    'TRX natif' => [['type' => 'TransferContract']],
    'revert' => [['result' => 'REVERT']],
]);

it('ne confirme rien et retente quand le fournisseur est indisponible', function () {
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    $down = true;
    fakeTronGrid([TG_TX => ['to' => payWallet($request), 'amount' => $request->amount_expected]], $down);

    expect(fn () => app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'poll'))
        ->toThrow(ProviderUnavailable::class);
    $event = BlockchainEvent::sole();
    expect($event->processed_at)->toBeNull()->and($event->error)->toContain('503')
        ->and(Payment::count())->toBe(0)
        ->and($request->fresh()->status)->toBe(PaymentStatus::Pending);

    app(ProviderHealth::class)->recordFailure('x');
    app(ProviderHealth::class)->recordFailure('x');
    expect(app(ProviderHealth::class)->snapshot()['degraded'])->toBeTrue();

    $down = false;
    app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'poll');
    expect($request->fresh()->status)->toBe(PaymentStatus::Confirmed)
        ->and(app(ProviderHealth::class)->snapshot()['degraded'])->toBeFalse();
});

it('laisse en attente une transaction pas encore visible', function () {
    [, $business] = merchant();
    $request = payCreate($business, '25', 'live');
    fakeTronGrid([]);

    $result = app(TransferIngestor::class)->ingest(TG_TX, payWallet($request), 'live', 'provider_webhook');

    expect($result['status'])->toBe('not_found')
        ->and(BlockchainEvent::sole()->processed_at)->toBeNull();
});

it('refuse tout réseau autre que TRON Mainnet', function () {
    config(['kassa.tron.network' => 'tron-nile']);
    fakeTronGrid([]);

    expect(fn () => app(TronGridProvider::class)->transactionInfo(TG_TX))->toThrow(ProviderUnavailable::class, 'Mainnet');
    Http::assertNothingSent();
});

it('vérifie un transfert de TRX natif pour la preuve de contrôle d\'adresse', function () {
    $from = payRandomAddress();
    $to = payRandomAddress();
    Http::fake([
        '*/walletsolidity/gettransactioninfobyid' => Http::response(['id' => TG_TX, 'blockNumber' => 1, 'blockTimeStamp' => now()->getTimestampMs()]),
        '*/walletsolidity/gettransactionbyid' => Http::response(['ret' => [['contractRet' => 'SUCCESS']], 'raw_data' => ['contract' => [[
            'type' => 'TransferContract', 'parameter' => ['value' => ['amount' => 1234567, 'owner_address' => $from->hex, 'to_address' => $to->hex]],
        ]]]]),
    ]);

    $transfer = app(TransferVerifier::class)->verifyTrxTransfer(TG_TX, $from, $to, 'live');

    expect($transfer->kind)->toBe('trx')->and($transfer->amount)->toBe('1234567')
        ->and(app(TransferVerifier::class)->verifyTrxTransfer(TG_TX, $to, $from, 'live'))->toBeNull()
        ->and(app(TransferVerifier::class)->verifyUsdtTransfer(TG_TX, $to, 'live'))->toBeNull();
});
