<?php

namespace App\Http\Middleware;

use App\Domain\Developer\ApiException;
use App\Models\IdempotencyKey;
use App\Support\CurrentBusiness;
use Closure;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

/**
 * Idempotence des créations (en-tête Idempotency-Key, par entreprise, conservé 24 h) :
 * - même clé + même requête → la réponse enregistrée est rejouée (en-tête Idempotent-Replayed: true) ;
 * - même clé + requête différente → 409 idempotency_conflict ;
 * - requête d'origine encore en cours → 409 request_in_progress.
 * Les réponses 5xx ne sont pas enregistrées : la requête peut être retentée avec la même clé.
 * L'identifiant de la clé est exposé dans $request->attributes['idempotency_key_id'].
 * À placer après kassa.apikey ou kassa.business (l'entreprise doit être connue).
 */
final class EnforceIdempotency
{
    public function __construct(private readonly CurrentBusiness $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->method() !== 'POST') {
            return $next($request);
        }

        $key = trim((string) $request->header('Idempotency-Key', ''));
        if ($key === '') {
            throw ApiException::invalidRequest(400, 'idempotency_key_required', 'L\'en-tête Idempotency-Key est obligatoire pour cette requête.', 'Idempotency-Key');
        }
        if (strlen($key) > 255) {
            throw ApiException::invalidRequest(400, 'idempotency_key_invalid', 'L\'en-tête Idempotency-Key ne doit pas dépasser 255 caractères.', 'Idempotency-Key');
        }

        $businessId = $this->context->business()->id;
        $hash = hash('sha256', $request->method().' '.$request->path()."\n".$this->context->mode."\n".$request->getContent());

        $record = $this->acquire($businessId, $key, $hash);
        if ($record instanceof Response) {
            return $record;
        }

        $request->attributes->set('idempotency_key_id', $record->id);

        try {
            $response = $next($request);
        } catch (\Throwable $e) {
            $record->delete(); // échec non enregistré : la même clé peut être réutilisée
            throw $e;
        }

        if ($response->getStatusCode() >= 500) {
            $record->delete();

            return $response;
        }

        $record->forceFill([
            'response_status' => $response->getStatusCode(),
            'response_body' => json_decode((string) $response->getContent(), true),
            'locked_until' => null,
        ])->save();

        return $response;
    }

    private function acquire(string $businessId, string $key, string $hash): IdempotencyKey|Response
    {
        try {
            return DB::transaction(function () use ($businessId, $key, $hash) {
                $existing = IdempotencyKey::where('business_id', $businessId)->where('key', $key)->lockForUpdate()->first();

                if (! $existing) {
                    return IdempotencyKey::create([
                        'business_id' => $businessId,
                        'key' => $key,
                        'request_hash' => $hash,
                        'locked_until' => now()->addSeconds((int) config('kassa_developer.idempotency.lock_seconds')),
                    ]);
                }

                if (! hash_equals($existing->request_hash, $hash)) {
                    throw ApiException::invalidRequest(409, 'idempotency_conflict', 'Cette clé d\'idempotence a déjà été utilisée avec une requête différente.', 'Idempotency-Key');
                }

                if ($existing->response_status !== null) {
                    return new JsonResponse($existing->response_body, $existing->response_status, ['Idempotent-Replayed' => 'true']);
                }

                if ($existing->locked_until && $existing->locked_until->isFuture()) {
                    throw ApiException::invalidRequest(409, 'request_in_progress', 'Une requête avec cette clé d\'idempotence est en cours de traitement.', 'Idempotency-Key');
                }

                // Requête précédente interrompue sans réponse : reprise.
                $existing->forceFill(['locked_until' => now()->addSeconds((int) config('kassa_developer.idempotency.lock_seconds'))])->save();

                return $existing;
            });
        } catch (UniqueConstraintViolationException) {
            throw ApiException::invalidRequest(409, 'request_in_progress', 'Une requête avec cette clé d\'idempotence est en cours de traitement.', 'Idempotency-Key');
        }
    }
}
