<?php

namespace App\Http\Resources\Billing;

use App\Models\Settlement;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Settlement */
final class SettlementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'object' => 'settlement',
            'business_id' => $this->when($request->is('api/admin/*'), $this->business_id),
            'mode' => $this->mode,
            'status' => $this->status,
            'tx_hash' => $this->submitted_tx_hash,
            'amount' => Usdt::json($this->amount),
            'verification_attempts' => $this->verification_attempts,
            'verified_at' => $this->verified_at?->toIso8601String(),
            'rejection_reason' => $this->rejection_reason,
            'from_address' => $this->whenLoaded('blockchainTransfer', fn () => $this->blockchainTransfer?->from_address),
            'allocations' => $this->whenLoaded('allocations', fn () => $this->allocations->map(fn ($a) => [
                'invoice_id' => $a->invoice_id,
                'amount_allocated' => Usdt::json($a->amount_allocated),
            ])),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
