<?php

namespace App\Http\Controllers\Billing;

use App\Domain\Billing\BillingSummary;
use App\Http\Controllers\Controller;
use App\Http\Resources\Billing\FeeEntryResource;
use App\Models\FeeLedgerEntry;
use App\Support\CurrentBusiness;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class FeeController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context) {}

    public function summary(BillingSummary $summary): JsonResponse
    {
        return response()->json(['data' => $summary->forBusiness($this->context->business(), $this->context->mode)]);
    }

    public function entries(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'type' => ['sometimes', 'in:fee,reversal,adjustment'],
            'invoiced' => ['sometimes', 'boolean'],
            'from' => ['sometimes', 'date'],
            'to' => ['sometimes', 'date'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $entries = FeeLedgerEntry::query()
            ->with('paymentRequest')
            ->where('business_id', $this->context->business()->id)
            ->where('mode', $this->context->mode)
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('type', $type))
            ->when(array_key_exists('invoiced', $filters), fn ($q) => $request->boolean('invoiced') ? $q->whereNotNull('invoice_id') : $q->whereNull('invoice_id'))
            ->when($filters['from'] ?? null, fn ($q, $from) => $q->where('created_at', '>=', $from))
            ->when($filters['to'] ?? null, fn ($q, $to) => $q->where('created_at', '<', now()->parse($to)->addDay()))
            ->latest('created_at')->latest('id')
            ->paginate($filters['per_page'] ?? 25);

        return FeeEntryResource::collection($entries);
    }
}
