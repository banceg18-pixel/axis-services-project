<?php

namespace App\Http\Resources\Account;

use App\Models\WalletAddress;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin WalletAddress */
class WalletAddressResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'network' => $this->network,
            'address' => $this->address,
            'label' => $this->label,
            'is_primary' => $this->is_primary,
            'verification' => [
                'status' => $this->verification_status,
                'method' => $this->verification_method,
                'expires_at' => $this->verification_expires_at?->toIso8601String(),
                'verified_at' => $this->verified_at?->toIso8601String(),
            ],
            'usable_from' => $this->usable_from?->toIso8601String(),
            'archived_at' => $this->archived_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
