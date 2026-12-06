<?php

namespace App\Http\Resources\Developer;

use App\Models\ApiKey;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ApiKey */
final class ApiKeyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'mode' => $this->mode,
            'prefix' => $this->prefix,
            'redacted_key' => $this->prefix.'_'.str_repeat('•', 8).$this->last_four,
            'scopes' => $this->scopes,
            'status' => $this->revoked_at ? 'revoked' : (($this->expires_at && $this->expires_at->isPast()) ? 'expired' : 'active'),
            'last_used_at' => $this->last_used_at?->toIso8601String(),
            'expires_at' => $this->expires_at?->toIso8601String(),
            'revoked_at' => $this->revoked_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
