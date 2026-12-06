<?php

namespace App\Domain\Blockchain\Providers;

use App\Domain\Blockchain\Data\TransactionInfo;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\ProviderHealth;
use App\Domain\Blockchain\TronProvider;
use App\Domain\Wallet\TronAddress;
use Carbon\CarbonImmutable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Fournisseur TronGrid (API HTTP officielle TRON). Endpoints :
 * - GET  /v1/accounts/{addr}/transactions/trc20 : candidats entrants
 * - POST /walletsolidity/gettransactioninfobyid : état irréversible
 * - POST /wallet/gettransactioninfobyid         : état courant (bloc inclus, non solidifié)
 * - POST /wallet(solidity)/gettransactionbyid   : type de contrat, résultat, TRX natif
 * - POST /walletsolidity/getnowblock            : dernier bloc solidifié
 */
final class TronGridProvider implements TronProvider
{
    public function __construct(private readonly ProviderHealth $health) {}

    public function name(): string
    {
        return 'trongrid';
    }

    public function incomingTransferCandidates(TronAddress $address, ?string $usdtContractHex, CarbonImmutable $since): array
    {
        $query = [
            'only_to' => 'true',
            'limit' => (int) config('kassa_payments.trongrid.page_limit', 200),
            'min_timestamp' => $since->getTimestampMs(),
            'order_by' => 'block_timestamp,asc',
        ];
        if ($usdtContractHex !== null) {
            $query['contract_address'] = TronAddress::fromHex($usdtContractHex)->base58;
        }

        $hashes = [];
        for ($page = 0; $page < (int) config('kassa_payments.trongrid.max_pages', 10); $page++) {
            $body = $this->send(fn (PendingRequest $http) => $http->get("/v1/accounts/{$address->base58}/transactions/trc20", $query));

            foreach ((array) ($body['data'] ?? []) as $row) {
                if (is_string($row['transaction_id'] ?? null)) {
                    $hashes[] = strtolower($row['transaction_id']);
                }
            }

            $fingerprint = $body['meta']['fingerprint'] ?? null;
            if (! is_string($fingerprint) || $fingerprint === '') {
                break;
            }
            $query['fingerprint'] = $fingerprint;
        }

        return array_values(array_unique($hashes));
    }

    public function transactionInfo(string $txHash): ?TransactionInfo
    {
        $txHash = strtolower($txHash);
        $solidified = true;
        $info = $this->post('/walletsolidity/gettransactioninfobyid', ['value' => $txHash]);
        if (! isset($info['blockNumber'])) {
            $solidified = false;
            $info = $this->post('/wallet/gettransactioninfobyid', ['value' => $txHash]);
            if (! isset($info['blockNumber'])) {
                return null;
            }
        }

        $tx = $this->post($solidified ? '/walletsolidity/gettransactionbyid' : '/wallet/gettransactionbyid', ['value' => $txHash]);
        $contract = $tx['raw_data']['contract'][0] ?? [];
        $type = (string) ($contract['type'] ?? 'Unknown');
        $value = (array) ($contract['parameter']['value'] ?? []);

        $success = match ($type) {
            'TriggerSmartContract' => ($info['receipt']['result'] ?? null) === 'SUCCESS',
            default => ($tx['ret'][0]['contractRet'] ?? null) === 'SUCCESS' && ($info['result'] ?? null) !== 'FAILED',
        };

        $logs = [];
        foreach ((array) ($info['log'] ?? []) as $log) {
            $logs[] = [
                'address' => strtolower((string) ($log['address'] ?? '')),
                'topics' => array_map(fn ($t) => strtolower((string) $t), (array) ($log['topics'] ?? [])),
                'data' => strtolower((string) ($log['data'] ?? '')),
            ];
        }

        $trx = null;
        if ($type === 'TransferContract' && isset($value['owner_address'], $value['to_address'], $value['amount'])) {
            $trx = [
                'from' => strtolower((string) $value['owner_address']),
                'to' => strtolower((string) $value['to_address']),
                'amount_sun' => (string) $value['amount'],
            ];
        }

        return new TransactionInfo(
            txHash: $txHash,
            network: (string) config('kassa.tron.network'),
            contractType: $type,
            success: $success,
            solidified: $solidified,
            blockNumber: (int) $info['blockNumber'],
            blockTimestampMs: isset($info['blockTimeStamp']) ? (int) $info['blockTimeStamp'] : null,
            logs: $logs,
            trx: $trx,
        );
    }

    public function latestSolidifiedBlock(): int
    {
        $block = $this->post('/walletsolidity/getnowblock', []);
        $number = $block['block_header']['raw_data']['number'] ?? null;
        if (! is_int($number)) {
            throw new ProviderUnavailable('Réponse inattendue de TronGrid (getnowblock).');
        }
        $this->health->recordSuccess($number);

        return $number;
    }

    private function post(string $path, array $payload): array
    {
        return $this->send(fn (PendingRequest $http) => $http->post($path, $payload === [] ? (object) [] : $payload));
    }

    /** @param callable(PendingRequest): Response $call */
    private function send(callable $call): array
    {
        if (config('kassa.tron.network') !== 'tron-mainnet') {
            throw new ProviderUnavailable('Réseau non pris en charge : seul TRON Mainnet est autorisé.');
        }

        $http = Http::baseUrl(rtrim((string) config('kassa.tron.trongrid.url'), '/'))
            ->acceptJson()
            ->timeout((int) config('kassa.tron.trongrid.timeout_seconds', 10))
            ->retry(
                (array) config('kassa_payments.trongrid.retry_ms', [200, 800, 3200]),
                when: fn ($e) => $e instanceof ConnectionException
                    || ($e instanceof RequestException && ($e->response->serverError() || $e->response->status() === 429)),
                throw: false,
            );
        if ($key = config('kassa.tron.trongrid.api_key')) {
            $http = $http->withHeaders(['TRON-PRO-API-KEY' => $key]);
        }

        try {
            $response = $call($http);
        } catch (ConnectionException|RequestException $e) {
            $this->health->recordFailure($e->getMessage());
            throw new ProviderUnavailable('TronGrid injoignable : '.$e->getMessage(), previous: $e);
        }

        if (! $response->successful()) {
            $this->health->recordFailure('HTTP '.$response->status());
            throw new ProviderUnavailable('TronGrid a répondu HTTP '.$response->status().'.');
        }

        $body = $response->json();
        if (! is_array($body)) {
            $this->health->recordFailure('Réponse non JSON');
            throw new ProviderUnavailable('Réponse inattendue de TronGrid.');
        }
        $this->health->recordSuccess();

        return $body;
    }
}
