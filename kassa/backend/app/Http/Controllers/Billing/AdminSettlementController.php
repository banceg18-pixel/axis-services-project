<?php

namespace App\Http\Controllers\Billing;

use App\Domain\Billing\SettlementService;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\ReasonRequest;
use App\Http\Resources\Billing\SettlementResource;
use App\Models\Settlement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use InvalidArgumentException;

/** Contrôle manuel des règlements (transfert vérifié on-chain mais adresse d'origine non vérifiée). */
final class AdminSettlementController extends Controller
{
    public function __construct(private readonly SettlementService $settlements) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate(['status' => ['sometimes', 'in:submitted,verifying,confirmed,rejected,review_required']]);

        return SettlementResource::collection(
            Settlement::query()->with(['blockchainTransfer', 'allocations'])
                ->when($filters['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
                ->latest()->paginate(50)
        );
    }

    public function approve(ReasonRequest $request, Settlement $settlement): JsonResponse|SettlementResource
    {
        return $this->act(fn () => $this->settlements->approve($settlement, $request->validated('reason'), $request->user()));
    }

    public function reject(ReasonRequest $request, Settlement $settlement): JsonResponse|SettlementResource
    {
        return $this->act(fn () => $this->settlements->reject($settlement, $request->validated('reason'), $request->user()));
    }

    private function act(callable $action): JsonResponse|SettlementResource
    {
        try {
            return new SettlementResource($action()->load('allocations'));
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }
}
