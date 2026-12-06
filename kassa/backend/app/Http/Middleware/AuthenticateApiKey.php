<?php

namespace App\Http\Middleware;

use App\Domain\Developer\ApiException;
use App\Domain\Developer\ApiKeyService;
use App\Models\ApiKey;
use App\Models\ApiRequestLog;
use App\Support\CurrentBusiness;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

/**
 * Authentification de l'API publique par clé : « Authorization: Bearer kssa_{mode}_{prefix8}_{secret32} ».
 * Usage : ->middleware('kassa.apikey:payment_requests:write') — chaque paramètre est un scope requis.
 */
final class AuthenticateApiKey
{
    private const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

    public function __construct(private readonly CurrentBusiness $context) {}

    public function handle(Request $request, Closure $next, string ...$scopes): Response
    {
        $request->attributes->set('api_started_at', microtime(true));

        $parsed = ApiKeyService::parse((string) $request->bearerToken());
        if ($parsed === null) {
            throw ApiException::authentication('invalid_api_key', 'Clé API absente ou mal formée.');
        }

        $apiKey = ApiKey::with('business')->where('prefix', $parsed['prefix'])->first();
        if (! $apiKey || ! hash_equals($apiKey->secret_hash, hash('sha256', $parsed['secret']))) {
            throw ApiException::authentication('invalid_api_key', 'Clé API invalide.');
        }
        if ($apiKey->revoked_at || ($apiKey->expires_at && $apiKey->expires_at->isPast())) {
            throw ApiException::authentication('api_key_revoked', 'Cette clé API a été révoquée ou a expiré.');
        }

        $request->attributes->set('api_key_id', $apiKey->id);

        $this->throttle($apiKey);

        $missing = array_diff($scopes, $apiKey->scopes ?? []);
        if ($missing !== []) {
            throw ApiException::permission('insufficient_scope', 'Permission manquante pour cette clé : '.implode(', ', $missing).'.');
        }

        $business = $apiKey->business;
        if ($business->status !== 'active' && ! in_array($request->method(), self::SAFE_METHODS, true)) {
            throw ApiException::permission('business_suspended', 'Compte suspendu : seules les lectures sont autorisées.');
        }

        $this->context->business = $business;
        $this->context->mode = $apiKey->mode;
        $this->context->apiKey = $apiKey;

        if (! $apiKey->last_used_at || $apiKey->last_used_at->lt(now()->subMinute())) {
            $apiKey->forceFill(['last_used_at' => now()])->saveQuietly();
        }

        $response = $next($request);

        $limit = (int) config('kassa_developer.api_keys.rate_limit_per_minute');
        $response->headers->set('X-RateLimit-Limit', (string) $limit);
        $response->headers->set('X-RateLimit-Remaining', (string) max(0, RateLimiter::remaining($this->limiterKey($apiKey), $limit)));

        return $response;
    }

    public function terminate(Request $request, Response $response): void
    {
        $apiKeyId = $request->attributes->get('api_key_id');
        if (! $apiKeyId) {
            return;
        }

        $started = (float) $request->attributes->get('api_started_at', microtime(true));
        ApiRequestLog::create([
            'api_key_id' => $apiKeyId,
            'method' => $request->method(),
            'path' => substr('/'.ltrim($request->path(), '/'), 0, 255),
            'status' => $response->getStatusCode(),
            'ip' => $request->ip(),
            'duration_ms' => (int) round((microtime(true) - $started) * 1000),
            'created_at' => now(),
        ]);
    }

    private function throttle(ApiKey $apiKey): void
    {
        $limit = (int) config('kassa_developer.api_keys.rate_limit_per_minute');
        $key = $this->limiterKey($apiKey);

        if (RateLimiter::tooManyAttempts($key, $limit)) {
            $retryAfter = RateLimiter::availableIn($key);

            throw new ApiException(429, 'rate_limit_error', 'rate_limited', 'Limite de requêtes atteinte pour cette clé.', null, [
                'Retry-After' => (string) $retryAfter,
                'X-RateLimit-Limit' => (string) $limit,
                'X-RateLimit-Remaining' => '0',
            ]);
        }

        RateLimiter::hit($key, 60);
    }

    private function limiterKey(ApiKey $apiKey): string
    {
        return 'kassa-api-key:'.$apiKey->id;
    }
}
