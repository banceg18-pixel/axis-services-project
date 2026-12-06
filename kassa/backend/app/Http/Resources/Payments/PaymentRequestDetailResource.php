<?php

namespace App\Http\Resources\Payments;

use Illuminate\Http\Request;

/** Détail d'une demande : historique des statuts et transferts attribués (rapprochement, support). */
class PaymentRequestDetailResource extends PaymentRequestResource
{
    public function toArray(Request $request): array
    {
        return parent::toArray($request) + [
            'status_history' => $this->statusHistories->sortBy('created_at')->values()->map(fn ($h) => [
                'from' => $h->from_status,
                'to' => $h->to_status,
                'reason' => $h->reason,
                'actor_type' => $h->actor_type,
                'at' => $h->created_at?->toIso8601String(),
            ]),
            'payments' => $this->payments->map(fn ($p) => [
                'id' => $p->id,
                'attribution' => $p->attribution,
                'attribution_reason' => $p->attribution_reason,
                'transfer' => TransferResource::make($p->blockchainTransfer),
                'created_at' => $p->created_at?->toIso8601String(),
            ]),
        ];
    }
}
