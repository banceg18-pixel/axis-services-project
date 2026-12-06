<?php

namespace App\Http\Controllers\Payments;

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\Providers\SimulatedTronProvider;
use App\Domain\Developer\ApiException;
use App\Domain\Payment\PaymentRequestService;
use App\Domain\Payment\PaymentSimulator;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Payments\StorePaymentRequestRequest;
use App\Http\Resources\Payments\PaymentRequestDetailResource;
use App\Http\Resources\Payments\PaymentRequestResource;
use App\Models\PaymentRequest;
use App\Support\CurrentBusiness;
use App\Support\Money\Usdt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Demandes de paiement du commerçant courant (dashboard en session, API v1 par clé). */
class PaymentRequestController extends Controller
{
    public function __construct(
        private readonly CurrentBusiness $context,
        private readonly PaymentRequestService $service,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->query('per_page', 25), 1), 100);

        return PaymentRequestResource::collection($this->filtered($request)->paginate($perPage)->withQueryString());
    }

    public function store(StorePaymentRequestRequest $request): JsonResponse
    {
        $paymentRequest = $this->service->create(
            $this->context->business(),
            $this->context->mode,
            $request->validated(),
            $this->context->apiKey ? 'api' : 'dashboard',
            $request->attributes->get('idempotency_key_id'),
            $this->context->actorType(),
            $this->context->actorId(),
        );

        return PaymentRequestResource::make($paymentRequest->load('walletAddress'))->response()->setStatusCode(201);
    }

    public function show(string $paymentRequest): PaymentRequestDetailResource
    {
        return PaymentRequestDetailResource::make(
            $this->find($paymentRequest)->load(['walletAddress', 'payments.blockchainTransfer', 'statusHistories', 'fee'])
        );
    }

    public function cancel(string $paymentRequest): PaymentRequestResource
    {
        $model = $this->service->cancel($this->find($paymentRequest), $this->context->actorType(), $this->context->actorId());

        return PaymentRequestResource::make($model->load('walletAddress'));
    }

    public function acceptUnderpaid(string $paymentRequest): PaymentRequestResource
    {
        $model = $this->service->acceptUnderpaid($this->find($paymentRequest), $this->context->actorType(), $this->context->actorId());

        return PaymentRequestResource::make($model->load('walletAddress'));
    }

    /** Mode test uniquement : injecte une transaction simulée puis la traite comme une vraie. */
    public function simulate(Request $request, string $paymentRequest, PaymentSimulator $simulator): JsonResponse
    {
        if ($this->context->mode !== 'test' || ! SimulatedTronProvider::isEnabled()) {
            abort(404);
        }
        $data = $request->validate(['scenario' => ['required', Rule::in(PaymentSimulator::SCENARIOS)]]);
        $model = $this->find($paymentRequest);

        try {
            $result = $simulator->run($model, $data['scenario'], $this->context->actorId());
        } catch (ProviderUnavailable $e) {
            throw ApiException::invalidRequest(409, 'simulator_unavailable', $e->getMessage());
        }

        return response()->json([
            'simulated' => true,
            'scenario' => $result['scenario'],
            'tx_hash' => $result['tx_hash'],
            'ingestion' => $result['ingestion'],
            'payment_request' => PaymentRequestDetailResource::make(
                $model->fresh()->load(['walletAddress', 'payments.blockchainTransfer', 'statusHistories', 'fee'])
            ),
        ]);
    }

    /** Export CSV (mêmes filtres que la liste), protégé contre l'injection de formules. */
    public function export(Request $request): StreamedResponse
    {
        $query = $this->filtered($request);

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['reference', 'created_at', 'status', 'merchant_order_ref', 'amount_requested', 'amount_expected', 'amount_received', 'receiving_address', 'tx_hashes', 'fee', 'confirmed_at'], ';');
            $query->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $r) {
                    fputcsv($out, array_map([$this, 'csvSafe'], [
                        $r->reference,
                        $r->created_at?->toIso8601String(),
                        $r->status->value,
                        $r->merchant_order_ref,
                        Usdt::fromUnits($r->amount_requested),
                        Usdt::fromUnits($r->amount_expected),
                        Usdt::fromUnits($r->amount_received),
                        $r->walletAddress->address,
                        $r->payments->map(fn ($p) => $p->blockchainTransfer->tx_hash)->implode(' '),
                        $r->fee ? Usdt::fromUnits($r->fee->amount) : '',
                        $r->confirmed_at?->toIso8601String(),
                    ]), ';');
                }
            });
            fclose($out);
        }, 'kassa-paiements-'.$this->context->mode.'-'.now()->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function csvSafe(mixed $value): string
    {
        $value = (string) $value;

        return preg_match('/^[=+\-@\t\r]/', $value) ? "'".$value : $value;
    }

    private function find(string $id): PaymentRequest
    {
        return PaymentRequest::forContext($this->context->business()->id, $this->context->mode)->findOrFail($id);
    }

    private function filtered(Request $request): Builder
    {
        $data = $request->validate([
            'status' => ['nullable', 'string'],
            'q' => ['nullable', 'string', 'max:120'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'sort' => ['nullable', Rule::in(['created_at', '-created_at', 'amount', '-amount'])],
        ]);

        $query = PaymentRequest::forContext($this->context->business()->id, $this->context->mode)
            ->with(['walletAddress', 'payments.blockchainTransfer', 'fee']);

        if (! empty($data['status'])) {
            $statuses = array_filter(explode(',', $data['status']), fn ($s) => PaymentStatus::tryFrom($s) !== null);
            $query->whereIn('status', $statuses ?: ['__none__']);
        }
        if (! empty($data['q'])) {
            $q = $data['q'];
            $query->where(fn ($w) => $w->where('reference', $q)
                ->orWhere('merchant_order_ref', 'ilike', '%'.addcslashes($q, '%_\\').'%')
                ->orWhereHas('payments.blockchainTransfer', fn ($t) => $t->where('tx_hash', strtolower($q))));
        }
        if (! empty($data['from'])) {
            $query->where('created_at', '>=', $data['from']);
        }
        if (! empty($data['to'])) {
            $query->where('created_at', '<=', $data['to']);
        }

        $sort = $data['sort'] ?? '-created_at';
        $column = ltrim($sort, '-') === 'amount' ? 'amount_requested' : 'created_at';

        return $query->orderBy($column, str_starts_with($sort, '-') ? 'desc' : 'asc')->orderBy('id');
    }
}
