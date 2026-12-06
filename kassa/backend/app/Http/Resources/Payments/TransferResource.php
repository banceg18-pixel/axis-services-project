<?php

namespace App\Http\Resources\Payments;

use App\Models\BlockchainTransfer;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin BlockchainTransfer */
class TransferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'object' => 'transfer',
            'network' => $this->network,
            'token' => $this->kind === 'trc20' ? 'USDT' : 'TRX',
            'tx_hash' => $this->tx_hash,
            'log_index' => $this->log_index,
            'from_address' => $this->from_address,
            'to_address' => $this->to_address,
            'amount' => $this->kind === 'trc20' ? Usdt::json($this->amount) : ['amount_sun' => (string) $this->amount],
            'block_number' => $this->block_number,
            'block_timestamp' => $this->block_timestamp?->toIso8601String(),
            'status' => $this->tx_status,
            'finality' => $this->finality,
            'is_simulated' => $this->is_simulated,
            'payment_request_id' => $this->whenLoaded('payment', fn () => $this->payment?->payment_request_id),
            'verified_at' => $this->verified_at?->toIso8601String(),
        ];
    }
}
