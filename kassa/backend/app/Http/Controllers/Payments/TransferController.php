<?php

namespace App\Http\Controllers\Payments;

use App\Http\Controllers\Controller;
use App\Http\Resources\Payments\TransferResource;
use App\Models\BlockchainTransfer;
use App\Models\WalletAddress;
use App\Support\CurrentBusiness;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Transferts USDT vérifiés reçus sur les adresses du commerçant (attribués ou non). */
class TransferController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context) {}

    /** GET /api/v1/transactions (et dashboard) : ?attributed=true|false */
    public function index(Request $request): AnonymousResourceCollection
    {
        $data = $request->validate(['attributed' => ['nullable', 'in:true,false']]);
        $query = $this->query();
        if (($data['attributed'] ?? null) === 'true') {
            $query->has('payment');
        } elseif (($data['attributed'] ?? null) === 'false') {
            $query->doesntHave('payment');
        }

        return TransferResource::collection($query->paginate(25)->withQueryString());
    }

    /** Transferts entrants qu'aucune demande n'a pu revendiquer (l'adresse peut recevoir d'autres fonds). */
    public function unattributed(): AnonymousResourceCollection
    {
        return TransferResource::collection($this->query()->doesntHave('payment')->paginate(25));
    }

    private function query(): Builder
    {
        $addresses = WalletAddress::where('business_id', $this->context->business()->id)
            ->whereNull('archived_at')
            ->pluck('address');

        return BlockchainTransfer::query()
            ->with('payment')
            ->where('kind', 'trc20')
            ->where('is_simulated', $this->context->mode === 'test')
            ->whereIn('to_address', $addresses)
            ->orderByDesc('block_timestamp')
            ->orderByDesc('id');
    }
}
