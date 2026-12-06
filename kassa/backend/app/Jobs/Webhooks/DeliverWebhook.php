<?php

namespace App\Jobs\Webhooks;

use App\Domain\Webhooks\UrlGuard;
use App\Domain\Webhooks\WebhookSignature;
use App\Models\BusinessMember;
use App\Models\User;
use App\Models\WebhookDelivery;
use App\Notifications\Platform\WebhookEndpointDisabled;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Throwable;

/**
 * Une tentative de livraison d'un webhook. Les nouvelles tentatives ne passent pas par les retries de la file :
 * elles sont planifiées via next_attempt_at (1 min, 5 min, 30 min, 2 h, 6 h, 12 h, 24 h) et relancées
 * par la commande kassa:webhooks:dispatch-due. Après 72 h d'échecs consécutifs, le point de terminaison
 * est désactivé et le commerçant prévenu.
 */
final class DeliverWebhook implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $tries = 1;

    public function __construct(public readonly string $deliveryId) {}

    public function handle(UrlGuard $guard): void
    {
        $delivery = DB::transaction(function () {
            $delivery = WebhookDelivery::with('endpoint')->lockForUpdate()->find($this->deliveryId);
            if (! $delivery || $delivery->delivered_at || $delivery->failed_at) {
                return null;
            }
            if ($delivery->endpoint->status !== 'active') {
                $delivery->forceFill(['next_attempt_at' => null])->save();

                return null;
            }
            // Réserve la tentative pour éviter un double envoi concurrent.
            $delivery->forceFill(['attempt' => $delivery->attempt + 1, 'next_attempt_at' => null])->save();

            return $delivery;
        });

        if (! $delivery) {
            return;
        }

        $endpoint = $delivery->endpoint;
        $body = json_encode($delivery->payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        $timestamp = time();

        $status = null;
        $excerpt = null;

        if ($reason = $guard->refusalReason($endpoint->url)) {
            $excerpt = 'Envoi refusé : '.$reason;
        } else {
            try {
                $response = Http::withHeaders([
                    'Content-Type' => 'application/json',
                    'User-Agent' => 'Kassa-Webhooks/1',
                    'Kassa-Event-Id' => $delivery->event_id,
                    'Kassa-Timestamp' => (string) $timestamp,
                    'Kassa-Signature' => WebhookSignature::header($body, [$endpoint->secret], $timestamp),
                ])
                    ->timeout((int) config('kassa_developer.webhooks.timeout_seconds'))
                    ->withoutRedirecting()
                    ->withBody($body, 'application/json')
                    ->post($endpoint->url);

                $status = $response->status();
                $excerpt = substr($response->body(), 0, (int) config('kassa_developer.webhooks.response_excerpt_bytes'));
            } catch (Throwable $e) {
                $excerpt = 'Erreur réseau : '.substr($e->getMessage(), 0, 300);
            }
        }

        if ($status !== null && $status >= 200 && $status < 300) {
            $delivery->forceFill(['response_status' => $status, 'response_excerpt' => $excerpt, 'delivered_at' => now()])->save();
            $endpoint->forceFill(['consecutive_failures' => 0, 'first_failure_at' => null])->save();

            return;
        }

        $this->recordFailure($delivery, $status, $excerpt);
    }

    private function recordFailure(WebhookDelivery $delivery, ?int $status, ?string $excerpt): void
    {
        $endpoint = $delivery->endpoint;
        $backoff = config('kassa_developer.webhooks.backoff');
        $next = $backoff[$delivery->attempt - 1] ?? null;

        $delivery->forceFill([
            'response_status' => $status,
            'response_excerpt' => $excerpt,
            'next_attempt_at' => $next !== null ? now()->addSeconds($next) : null,
            'failed_at' => $next === null ? now() : null,
        ])->save();

        $endpoint->forceFill([
            'consecutive_failures' => $endpoint->consecutive_failures + 1,
            'first_failure_at' => $endpoint->first_failure_at ?? now(),
        ])->save();

        $limitHours = (int) config('kassa_developer.webhooks.disable_after_failing_hours');
        if ($endpoint->status === 'active' && $endpoint->first_failure_at->lte(now()->subHours($limitHours))) {
            $endpoint->forceFill(['status' => 'disabled', 'disabled_at' => now()])->save();

            $userIds = BusinessMember::where('business_id', $endpoint->business_id)->whereIn('role', ['owner', 'admin', 'developer'])->pluck('user_id');
            Notification::send(User::whereIn('id', $userIds)->get(), new WebhookEndpointDisabled($endpoint->id, $endpoint->url));
        }
    }
}
