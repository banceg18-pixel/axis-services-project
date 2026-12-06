<?php

namespace App\Http\Resources\Billing;

use App\Models\FeeRule;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin FeeRule */
final class FeeRuleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'scope' => $this->scope,
            'business_id' => $this->business_id,
            'rate_bps' => $this->rate_bps,
            'fixed_fee' => Usdt::json($this->fixed_fee_units),
            'min_fee' => Usdt::json($this->min_fee_units),
            'valid_from' => $this->valid_from->toIso8601String(),
            'valid_to' => $this->valid_to?->toIso8601String(),
            'is_demo_value' => $this->isDemo(),
            'reason' => $this->reason,
            'created_by' => $this->created_by,
        ];
    }
}
