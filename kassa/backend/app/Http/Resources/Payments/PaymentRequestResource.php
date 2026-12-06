<?php

namespace App\Http\Resources\Payments;

use App\Models\PaymentRequest;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Demande de paiement vue par son commerçant (dashboard et API v1).
 * Montants : {"amount": "100.004200", "amount_units": "100004200"}.
 *
 * @mixin PaymentRequest
 */
class PaymentRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $fee = $this->relationLoaded('fee') ? $this->fee : null;

        return [
            'id' => $this->id,
            'object' => 'payment_request',
            'reference' => $this->reference,
            'mode' => $this->mode,
            'status' => $this->status->value,
            'merchant_order_ref' => $this->merchant_order_ref,
            'description' => $this->description,
            'amount_requested' => Usdt::json($this->amount_requested),
            'amount_expected' => Usdt::json($this->amount_expected),
            'amount_received' => Usdt::json($this->amount_received),
            'amount_difference' => Usdt::json((string) BigInteger::of($this->amount_received)->minus($this->amount_expected)->abs())
                + ['direction' => match (BigInteger::of($this->amount_received)->compareTo($this->amount_expected)) {
                    -1 => 'under', 1 => 'over', default => 'none',
                }],
            'currency' => 'USDT',
            'network' => 'tron-trc20',
            'receiving_address' => $this->whenLoaded('walletAddress', fn () => $this->walletAddress->address),
            'hosted_url' => rtrim((string) config('kassa.frontend_url'), '/').'/pay/'.$this->reference,
            'return_url' => $this->return_url,
            'metadata' => $this->metadata ?? (object) [],
            'tx_hashes' => $this->whenLoaded('payments', fn () => $this->payments->map(fn ($p) => $p->blockchainTransfer?->tx_hash)->filter()->values()),
            'fee' => $fee ? Usdt::json($fee->amount) + ['rate_bps' => $fee->rate_bps] : null,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'late_payment_watch_until' => $this->grace_until?->toIso8601String(),
            'detected_at' => $this->detected_at?->toIso8601String(),
            'confirmed_at' => $this->confirmed_at?->toIso8601String(),
            'underpaid_accepted_at' => $this->underpaid_accepted_at?->toIso8601String(),
            'created_via' => $this->created_via,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
