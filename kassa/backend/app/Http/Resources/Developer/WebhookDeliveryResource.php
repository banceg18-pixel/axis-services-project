<?php

namespace App\Http\Resources\Developer;

use App\Models\WebhookDelivery;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin WebhookDelivery */
final class WebhookDeliveryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'event_type' => $this->event_type,
            'attempt' => $this->attempt,
            'status' => $this->delivered_at ? 'delivered' : ($this->failed_at ? 'failed' : 'pending'),
            'response_status' => $this->response_status,
            'response_excerpt' => $this->response_excerpt,
            'next_attempt_at' => $this->next_attempt_at?->toIso8601String(),
            'delivered_at' => $this->delivered_at?->toIso8601String(),
            'failed_at' => $this->failed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'payload' => $this->payload,
        ];
    }
}
