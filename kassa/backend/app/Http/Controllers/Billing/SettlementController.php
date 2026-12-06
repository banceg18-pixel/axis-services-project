<?php

namespace App\Http\Controllers\Billing;

use App\Domain\Billing\SettlementInstructionsMissing;
use App\Domain\Billing\SettlementService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\StoreSettlementRequest;
use App\Http\Resources\Billing\SettlementResource;
use App\Models\Invoice;
use App\Models\Settlement;
use App\Support\CurrentBusiness;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class SettlementController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context, private readonly SettlementService $settlements) {}

    public function index(): AnonymousResourceCollection
    {
        return SettlementResource::collection(
            Settlement::query()->with('allocations')
                ->where('business_id', $this->context->business()->id)->where('mode', $this->context->mode)
                ->latest()->paginate(25)
        );
    }

    public function instructions(): JsonResponse
    {
        $address = $this->settlements->collectionAddress();
        $due = Invoice::query()->open()->where('business_id', $this->context->business()->id)->where('mode', $this->context->mode)->get()
            ->reduce(fn (BigInteger $sum, Invoice $invoice) => $sum->plus($invoice->outstanding()), BigInteger::zero());

        return response()->json(['data' => [
            'configured' => $address !== null,
            'address' => $address?->base58,
            'network' => 'TRON (TRC-20)',
            'token' => 'USDT',
            'amount_due' => Usdt::json($due),
            'warnings' => [
                'Envoyez uniquement de l\'USDT sur le réseau TRON (TRC-20) : tout autre jeton ou réseau serait perdu.',
                'Après l\'envoi, soumettez le hash de la transaction : le règlement n\'est confirmé qu\'après vérification sur la blockchain.',
                'Un envoi depuis une adresse que vous n\'avez pas vérifiée dans Kassa (plateforme d\'échange par exemple) sera contrôlé manuellement.',
            ],
        ]]);
    }

    public function store(StoreSettlementRequest $request): JsonResponse
    {
        try {
            $settlement = $this->settlements->submit($this->context->business(), $request->validated('tx_hash'), $this->context->mode, $request->user());
        } catch (SettlementInstructionsMissing $e) {
            return response()->json(['message' => $e->getMessage()], 409);
        }

        return (new SettlementResource($settlement->refresh()))->response()->setStatusCode(202);
    }
}
