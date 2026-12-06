<?php

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\Providers\TronGridProvider;
use App\Domain\Wallet\TronAddress;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config(['kassa.tron.network' => 'tron-mainnet', 'kassa.tron.trongrid.api_key' => 'test-key', 'kassa_payments.trongrid.retry_ms' => [0, 0]]);
});

it('liste les candidats en suivant la pagination par empreinte', function () {
    Http::fakeSequence('*/v1/accounts/*')
        ->push(['data' => [['transaction_id' => 'AA'.str_repeat('1', 62)], ['transaction_id' => str_repeat('2', 64)]], 'meta' => ['fingerprint' => 'fp1']])
        ->push(['data' => [['transaction_id' => str_repeat('3', 64)]], 'meta' => []]);

    $address = TronAddress::fromBase58(TEST_TRON_ADDRESS);
    $hashes = app(TronGridProvider::class)->incomingTransferCandidates($address, '41a614f803b6fd780986a42c78ec9c7f77e6ded13c', CarbonImmutable::now()->subHour());

    expect($hashes)->toBe(['aa'.str_repeat('1', 62), str_repeat('2', 64), str_repeat('3', 64)]);
    Http::assertSent(fn (Request $r) => $r->hasHeader('TRON-PRO-API-KEY', 'test-key') && str_contains($r->url(), 'fingerprint=fp1'));
});

it('lit une transaction solidifiée', function () {
    Http::fake([
        '*/walletsolidity/gettransactioninfobyid' => Http::response(['id' => 'x', 'blockNumber' => 42, 'blockTimeStamp' => 1761800000000, 'receipt' => ['result' => 'SUCCESS'],
            'log' => [['address' => 'A614F803B6FD780986A42C78EC9C7F77E6DED13C', 'topics' => ['DDF252AD'], 'data' => '0F']]]),
        '*/walletsolidity/gettransactionbyid' => Http::response(['ret' => [['contractRet' => 'SUCCESS']], 'raw_data' => ['contract' => [['type' => 'TriggerSmartContract', 'parameter' => ['value' => []]]]]]),
    ]);

    $info = app(TronGridProvider::class)->transactionInfo(str_repeat('a', 64));

    expect($info->solidified)->toBeTrue()->and($info->success)->toBeTrue()
        ->and($info->blockNumber)->toBe(42)->and($info->contractType)->toBe('TriggerSmartContract')
        ->and($info->logs[0]['address'])->toBe('a614f803b6fd780986a42c78ec9c7f77e6ded13c');
});

it('se replie sur l\'état courant puis renvoie null si la transaction est inconnue', function () {
    Http::fake([
        '*/walletsolidity/*' => Http::response([]),
        '*/wallet/gettransactioninfobyid' => Http::sequence()->push(['id' => 'x', 'blockNumber' => 7, 'receipt' => ['result' => 'SUCCESS']])->push([]),
        '*/wallet/gettransactionbyid' => Http::response(['ret' => [['contractRet' => 'SUCCESS']], 'raw_data' => ['contract' => [['type' => 'TriggerSmartContract']]]]),
    ]);
    $provider = app(TronGridProvider::class);

    expect($provider->transactionInfo(str_repeat('b', 64))->solidified)->toBeFalse()
        ->and($provider->transactionInfo(str_repeat('c', 64)))->toBeNull();
});

it('marque en échec une transaction de contrat dont le reçu n\'est pas SUCCESS', function () {
    Http::fake([
        '*/walletsolidity/gettransactioninfobyid' => Http::response(['id' => 'x', 'blockNumber' => 9, 'result' => 'FAILED', 'receipt' => ['result' => 'OUT_OF_ENERGY']]),
        '*/walletsolidity/gettransactionbyid' => Http::response(['ret' => [['contractRet' => 'OUT_OF_ENERGY']], 'raw_data' => ['contract' => [['type' => 'TriggerSmartContract']]]]),
    ]);

    expect(app(TronGridProvider::class)->transactionInfo(str_repeat('d', 64))->success)->toBeFalse();
});

it('lit le dernier bloc solidifié', function () {
    Http::fake(['*/walletsolidity/getnowblock' => Http::response(['block_header' => ['raw_data' => ['number' => 70123456]]])]);

    expect(app(TronGridProvider::class)->latestSolidifiedBlock())->toBe(70123456);
});

it('lève ProviderUnavailable après les nouvelles tentatives', function () {
    Http::fake(['*' => Http::response('down', 502)]);

    expect(fn () => app(TronGridProvider::class)->transactionInfo(str_repeat('e', 64)))->toThrow(ProviderUnavailable::class);
    Http::assertSentCount(3);
});
