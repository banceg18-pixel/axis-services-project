<?php

namespace App\Http\Resources\Account;

use App\Models\Business;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Business */
class BusinessResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'website' => $this->website,
            'legal_name' => $this->legal_name,
            'country' => $this->country,
            'billing_address' => $this->billing_address,
            'billing_email' => $this->billing_email,
            'status' => $this->status,
            'suspended_reason' => $this->when($this->status === 'suspended', $this->suspended_reason),
            'onboarding_completed_at' => $this->onboarding_completed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
