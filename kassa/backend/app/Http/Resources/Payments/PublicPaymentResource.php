<?php

namespace App\Http\Resources\Payments;

use App\Domain\Blockchain\ProviderHealth;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Page de paiement publique : uniquement ce dont le payeur a besoin. Aucun identifiant interne,
 * aucune donnée de facturation ni métadonnée du commerçant.
 *
 * @mixin PaymentRequest
 */
class PublicPaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $remaining = BigInteger::of($this->amount_expected)->minus($this->amount_received);
        $paid = in_array($this->status, [PaymentStatus::Confirmed, PaymentStatus::Overpaid], true);

        return [
            'reference' => $this->reference,
            'merchant_name' => $this->business->name,
            'description' => $this->description,
            'merchant_order_ref' => $this->merchant_order_ref,
            'amount_expected' => Usdt::json($this->amount_expected),
            'amount_received' => Usdt::json($this->amount_received),
            'amount_remaining' => Usdt::json($remaining->isPositive() ? (string) $remaining : '0'),
            'token' => 'USDT',
            'network' => 'TRON (TRC-20)',
            'receiving_address' => $this->walletAddress->address,
            'status' => $this->status->value,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'detected_at' => $this->detected_at?->toIso8601String(),
            'confirmed_at' => $this->confirmed_at?->toIso8601String(),
            'is_test' => $this->mode === 'test',
            'provider_degraded' => $this->mode === 'live' && app(ProviderHealth::class)->isDegraded(),
            'return_url' => $paid ? $this->return_url : null,
        ];
    }
}
