<?php

namespace App\Domain\Webhooks;

use App\Domain\Audit\AuditLogger;
use App\Models\Business;
use App\Models\WebhookEndpoint;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Création, rotation et désactivation des points de terminaison des webhooks sortants. */
final class WebhookEndpointService
{
    public function __construct(private readonly AuditLogger $audit, private readonly UrlGuard $guard) {}

    /**
     * @param  list<string>  $events
     * @return array{0: WebhookEndpoint, 1: string} le point de terminaison et son secret (affiché une seule fois)
     */
    public function create(Business $business, string $mode, string $url, array $events, ?string $actorType = null, ?string $actorId = null): array
    {
        $this->assertUrlAllowed($url, $mode);

        $secret = self::generateSecret();
        $endpoint = WebhookEndpoint::create([
            'business_id' => $business->id,
            'mode' => $mode,
            'url' => $url,
            'events' => array_values(array_unique($events)),
            'secret' => $secret,
            'status' => 'active',
        ]);

        $this->audit->record('webhook_endpoint.created', $endpoint, null, null, ['url' => $url, 'mode' => $mode, 'events' => $events], $business->id, $actorType, $actorId);

        return [$endpoint, $secret];
    }

    public function rotateSecret(WebhookEndpoint $endpoint): string
    {
        $secret = self::generateSecret();
        $endpoint->forceFill(['secret' => $secret])->save();
        $this->audit->record('webhook_endpoint.secret_rotated', $endpoint, null, null, null, $endpoint->business_id);

        return $secret;
    }

    public function enable(WebhookEndpoint $endpoint): void
    {
        $endpoint->forceFill(['status' => 'active', 'disabled_at' => null, 'consecutive_failures' => 0, 'first_failure_at' => null])->save();
        $this->audit->record('webhook_endpoint.enabled', $endpoint, null, null, null, $endpoint->business_id);
    }

    public function delete(WebhookEndpoint $endpoint, ?string $actorType = null, ?string $actorId = null): void
    {
        // L'historique des livraisons est conservé : le point de terminaison est seulement désactivé.
        $endpoint->forceFill(['status' => 'disabled', 'disabled_at' => now()])->save();
        $this->audit->record('webhook_endpoint.deleted', $endpoint, null, null, ['url' => $endpoint->url], $endpoint->business_id, $actorType, $actorId);
    }

    public function assertUrlAllowed(string $url, string $mode): void
    {
        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));

        if ($scheme === 'http') {
            $local = in_array($host, ['localhost', '127.0.0.1', '[::1]', '::1'], true) || str_ends_with($host, '.localhost') || str_ends_with($host, '.test');
            if ($mode === 'live' || app()->isProduction() || ! $local) {
                throw ValidationException::withMessages(['url' => 'L\'URL doit utiliser HTTPS (HTTP n\'est accepté qu\'en local, en mode test).']);
            }

            return;
        }

        if ($reason = $this->guard->refusalReason($url)) {
            throw ValidationException::withMessages(['url' => $reason]);
        }
    }

    private static function generateSecret(): string
    {
        return 'whsec_'.Str::random(40);
    }
}
