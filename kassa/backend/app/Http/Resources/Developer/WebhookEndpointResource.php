<?php

namespace App\Http\Resources\Developer;

use App\Models\WebhookEndpoint;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin WebhookEndpoint */
final class WebhookEndpointResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'object' => 'webhook_endpoint',
            'id' => $this->id,
            'url' => $this->url,
            'mode' => $this->mode,
            'events' => $this->events,
            'status' => $this->status,
            'consecutive_failures' => $this->consecutive_failures,
            'disabled_at' => $this->disabled_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
