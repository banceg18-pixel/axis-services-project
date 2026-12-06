<?php

namespace App\Http\Controllers\Payments;

use App\Domain\Developer\ApiException;
use App\Domain\Wallet\TronAddress;
use App\Http\Controllers\Controller;
use App\Jobs\Payments\IngestTransfer;
use App\Models\BlockchainEvent;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Notification du fournisseur blockchain (mode live). Signature HMAC-SHA256 du corps brut obligatoire.
 * La notification n'est qu'un signal : la transaction est revérifiée auprès du fournisseur avant tout effet.
 * Corps attendu : {"tx_hash": "<64 hex>", "to_address": "T…"}.
 */
class ProviderWebhookController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $secret = config('kassa_payments.provider_webhook_secret');
        abort_if(! $secret, 404);

        $body = $request->getContent();
        $signature = (string) $request->header((string) config('kassa_payments.provider_webhook_signature_header'));
        if ($signature === '' || ! hash_equals(hash_hmac('sha256', $body, $secret), strtolower($signature))) {
            throw ApiException::authentication('invalid_signature', 'Signature de notification invalide.');
        }

        $data = json_decode($body, true);
        if (! is_array($data) || ! is_string($data['tx_hash'] ?? null) || ! preg_match('/^[0-9a-fA-F]{64}$/', $data['tx_hash'])
            || ! is_string($data['to_address'] ?? null) || ! TronAddress::isValid($data['to_address'])) {
            throw ApiException::invalidRequest(422, 'malformed_notification', 'Notification mal formée.');
        }

        try {
            BlockchainEvent::create([
                'source' => 'provider_webhook',
                'dedupe_key' => 'webhook:'.hash('sha256', $body),
                'payload' => $data,
                'received_at' => now(),
                'processed_at' => now(),
            ]);
        } catch (UniqueConstraintViolationException) {
            return response()->json(['received' => true, 'duplicate' => true], 202);
        }

        IngestTransfer::dispatch(strtolower($data['tx_hash']), $data['to_address'], 'live');

        return response()->json(['received' => true], 202);
    }
}
