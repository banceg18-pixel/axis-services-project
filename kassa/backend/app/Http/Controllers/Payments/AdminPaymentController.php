<?php

namespace App\Http\Controllers\Payments;

use App\Domain\Blockchain\ProviderHealth;
use App\Domain\Payment\ManualReconciliation;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\Payments\PaymentRequestDetailResource;
use App\Http\Resources\Payments\PaymentRequestResource;
use App\Http\Resources\Payments\TransferResource;
use App\Models\BlockchainEvent;
use App\Models\PaymentRequest;
use App\Models\ReconciliationCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

/** Console d'administration : recherche, détail, rapprochement manuel motivé et audité. */
class AdminPaymentController extends Controller
{
    public function __construct(private readonly ManualReconciliation $reconciliation) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $data = $request->validate(['q' => ['nullable', 'string', 'max:120'], 'status' => ['nullable', Rule::enum(PaymentStatus::class)], 'mode' => ['nullable', 'in:test,live']]);
        $query = PaymentRequest::with(['walletAddress', 'business', 'payments.blockchainTransfer', 'fee'])->latest()->orderByDesc('id');

        if (! empty($data['q'])) {
            $q = $data['q'];
            $query->where(fn ($w) => $w->where('reference', $q)
                ->orWhere('id', strlen($q) === 26 ? strtolower($q) : '__none__')
                ->orWhereHas('payments.blockchainTransfer', fn ($t) => $t->where('tx_hash', strtolower($q))));
        }
        foreach (['status', 'mode'] as $field) {
            if (! empty($data[$field])) {
                $query->where($field, $data[$field]);
            }
        }

        return PaymentRequestResource::collection($query->paginate(25)->withQueryString())
            ->additional(['provider_health' => app(ProviderHealth::class)->snapshot()]);
    }

    public function show(string $paymentRequest): JsonResponse
    {
        $model = PaymentRequest::with(['walletAddress', 'business', 'payments.blockchainTransfer', 'statusHistories', 'fee'])->findOrFail($paymentRequest);
        $hashes = $model->payments->map(fn ($p) => $p->blockchainTransfer->tx_hash);

        $events = BlockchainEvent::query()
            ->where(fn ($q) => $hashes->each(fn ($h) => $q->orWhere('dedupe_key', 'like', '%:'.$h.':%')))
            ->when($hashes->isEmpty(), fn ($q) => $q->whereRaw('false'))
            ->orderBy('received_at')
            ->get(['id', 'source', 'dedupe_key', 'received_at', 'processed_at', 'error']);

        $cases = ReconciliationCase::whereJsonContains('candidate_payment_request_ids', $model->id)->get();

        return response()->json([
            'data' => PaymentRequestDetailResource::make($model),
            'business' => ['id' => $model->business->id, 'name' => $model->business->name, 'status' => $model->business->status],
            'blockchain_events' => $events,
            'reconciliation_cases' => $cases,
        ]);
    }

    public function cases(Request $request): JsonResponse
    {
        $status = $request->validate(['status' => ['nullable', 'in:open,resolved,dismissed']])['status'] ?? 'open';
        $page = ReconciliationCase::with(['blockchainTransfer', 'business'])->where('status', $status)->latest()->paginate(25);

        return response()->json([
            'data' => collect($page->items())->map(fn (ReconciliationCase $c) => [
                'id' => $c->id,
                'kind' => $c->kind,
                'status' => $c->status,
                'business' => $c->business ? ['id' => $c->business->id, 'name' => $c->business->name] : null,
                'transfer' => TransferResource::make($c->blockchainTransfer),
                'candidate_payment_request_ids' => $c->candidate_payment_request_ids,
                'resolution' => $c->resolution,
                'resolved_at' => $c->resolved_at?->toIso8601String(),
                'created_at' => $c->created_at?->toIso8601String(),
            ]),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
        ]);
    }

    public function resolveCase(Request $request, string $case): JsonResponse
    {
        $data = $request->validate([
            'payment_request_id' => ['present', 'nullable', 'string', 'size:26'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);
        $resolved = $this->reconciliation->resolveCase(ReconciliationCase::findOrFail($case), $data['payment_request_id'], $data['reason'], $request->user());

        return response()->json(['data' => $resolved]);
    }

    public function correctStatus(Request $request, string $paymentRequest): PaymentRequestResource
    {
        $data = $request->validate([
            'status' => ['required', Rule::enum(PaymentStatus::class)],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);
        $model = $this->reconciliation->correctStatus(PaymentRequest::findOrFail($paymentRequest), PaymentStatus::from($data['status']), $data['reason'], $request->user());

        return PaymentRequestResource::make($model->load('walletAddress'));
    }
}
