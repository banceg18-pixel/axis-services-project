<?php

namespace App\Http\Resources\Billing;

use App\Models\FeeLedgerEntry;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin FeeLedgerEntry */
final class FeeEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'object' => 'fee_entry',
            'type' => $this->type,
            'mode' => $this->mode,
            'currency' => $this->currency,
            'amount' => Usdt::json($this->amount),
            'base_amount' => Usdt::json($this->base_amount),
            'rate_bps' => $this->rate_bps,
            'payment_request' => $this->whenLoaded('paymentRequest', fn () => $this->paymentRequest ? [
                'id' => $this->paymentRequest->id,
                'reference' => $this->paymentRequest->reference,
                'merchant_order_ref' => $this->paymentRequest->merchant_order_ref,
            ] : null),
            'invoice_id' => $this->invoice_id,
            'reverses_entry_id' => $this->reverses_entry_id,
            'reason' => $this->reason,
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
