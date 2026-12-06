<?php

namespace App\Http\Resources\Billing;

use App\Models\Invoice;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Invoice */
final class InvoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'object' => 'invoice',
            'number' => $this->number,
            'mode' => $this->mode,
            'status' => $this->status->value,
            'period' => ['start' => $this->period_start->toDateString(), 'end' => $this->period_end->toDateString()],
            'currency' => 'USDT',
            'subtotal' => Usdt::json($this->subtotal),
            'adjustments' => Usdt::json($this->adjustments),
            'total' => Usdt::json($this->total),
            'amount_paid' => Usdt::json($this->amount_paid),
            'outstanding' => Usdt::json($this->outstanding()),
            'issued_at' => $this->issued_at?->toIso8601String(),
            'due_at' => $this->due_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'amount' => Usdt::json($item->amount),
                'type' => $item->feeLedgerEntry->type,
                'base_amount' => Usdt::json($item->feeLedgerEntry->base_amount),
                'rate_bps' => $item->feeLedgerEntry->rate_bps,
                'reason' => $item->feeLedgerEntry->reason,
                'payment_request' => $item->feeLedgerEntry->paymentRequest ? [
                    'id' => $item->feeLedgerEntry->paymentRequest->id,
                    'reference' => $item->feeLedgerEntry->paymentRequest->reference,
                    'merchant_order_ref' => $item->feeLedgerEntry->paymentRequest->merchant_order_ref,
                ] : null,
                'recorded_at' => $item->feeLedgerEntry->created_at->toIso8601String(),
            ])),
            'settlements' => $this->whenLoaded('allocations', fn () => $this->allocations->map(fn ($allocation) => [
                'settlement_id' => $allocation->settlement_id,
                'amount_allocated' => Usdt::json($allocation->amount_allocated),
                'tx_hash' => $allocation->settlement->submitted_tx_hash,
                'verified_at' => $allocation->settlement->verified_at?->toIso8601String(),
            ])),
        ];
    }
}
