<?php

namespace App\Domain\Webhooks;

use App\Jobs\Webhooks\DeliverWebhook;
use App\Models\WebhookDelivery;
use App\Models\WebhookEndpoint;
use Illuminate\Support\Str;

/**
 * Crée un événement et une livraison par point de terminaison actif de la même entreprise et du même mode,
 * abonné à ce type d'événement. L'identifiant d'événement est commun à toutes les livraisons.
 */
final class WebhookDispatcher
{
    /** @return string l'identifiant d'événement (evt_…) */
    public function dispatch(string $businessId, string $mode, string $type, array $object): string
    {
        $eventId = 'evt_'.Str::lower((string) Str::ulid());

        $endpoints = WebhookEndpoint::where('business_id', $businessId)
            ->where('mode', $mode)
            ->where('status', 'active')
            ->whereJsonContains('events', $type)
            ->get();

        foreach ($endpoints as $endpoint) {
            $this->deliver($endpoint, $eventId, $type, $mode, $object);
        }

        return $eventId;
    }

    public function deliver(WebhookEndpoint $endpoint, string $eventId, string $type, string $mode, array $object): WebhookDelivery
    {
        $delivery = WebhookDelivery::create([
            'webhook_endpoint_id' => $endpoint->id,
            'event_id' => $eventId,
            'event_type' => $type,
            'payload' => [
                'id' => $eventId,
                'type' => $type,
                'created_at' => now()->toIso8601String(),
                'mode' => $mode,
                'data' => ['object' => $object],
            ],
            'attempt' => 0,
            'next_attempt_at' => now(),
        ]);

        DeliverWebhook::dispatch($delivery->id)->afterCommit();

        return $delivery;
    }
}
