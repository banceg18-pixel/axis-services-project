<?php

namespace App\Http\Controllers\Billing;

use App\Domain\Billing\BillingSummary;
use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Billing\InvoiceStatusService;
use App\Enums\InvoiceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Billing\GenerateInvoicesRequest;
use App\Http\Requests\Billing\ReasonRequest;
use App\Http\Resources\Billing\InvoiceResource;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use App\Models\Invoice;
use App\Support\Money\Usdt;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Console finance : synthèse, factures, émission manuelle, export comptable. */
final class AdminBillingController extends Controller
{
    public function summary(BillingSummary $summary): JsonResponse
    {
        return response()->json(['data' => $summary->platform()]);
    }

    public function invoices(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'in:draft,issued,partially_paid,paid,overdue,cancelled,disputed'],
            'business_id' => ['sometimes', 'string'],
            'mode' => ['sometimes', 'in:test,live'],
        ]);

        return InvoiceResource::collection(
            Invoice::query()
                ->where('mode', $filters['mode'] ?? 'live')
                ->when($filters['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
                ->when($filters['business_id'] ?? null, fn ($q, $b) => $q->where('business_id', $b))
                ->latest('issued_at')->paginate(50)
        );
    }

    public function cancel(ReasonRequest $request, Invoice $invoice, InvoiceStatusService $statuses): JsonResponse|InvoiceResource
    {
        if ($invoice->amount_paid !== '0') {
            return response()->json(['message' => 'Une facture déjà partiellement réglée ne peut pas être annulée : utilisez un ajustement.'], 422);
        }

        return $this->transition($statuses, $invoice, InvoiceStatus::Cancelled, $request->validated('reason'));
    }

    public function dispute(ReasonRequest $request, Invoice $invoice, InvoiceStatusService $statuses): JsonResponse|InvoiceResource
    {
        return $this->transition($statuses, $invoice, InvoiceStatus::Disputed, $request->validated('reason'));
    }

    public function generate(GenerateInvoicesRequest $request, InvoiceGenerator $generator): JsonResponse
    {
        $start = CarbonImmutable::parse($request->validated('period_start'));
        $end = CarbonImmutable::parse($request->validated('period_end'));
        $mode = $request->validated('mode', 'live');

        $businessIds = $request->validated('business_id')
            ? [$request->validated('business_id')]
            : FeeLedgerEntry::query()->whereNull('invoice_id')->where('mode', $mode)->distinct()->pluck('business_id')->all();

        $invoices = collect($businessIds)
            ->map(fn (string $id) => $generator->generateFor(Business::findOrFail($id), $start, $end, $mode))
            ->filter()->values();

        return response()->json(['data' => InvoiceResource::collection($invoices)->resolve()]);
    }

    public function export(Request $request): StreamedResponse
    {
        $mode = $request->validate(['mode' => ['sometimes', 'in:test,live']])['mode'] ?? 'live';

        return response()->streamDownload(function () use ($mode) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['numero', 'commercant_id', 'commercant', 'periode_debut', 'periode_fin', 'statut', 'sous_total_usdt', 'ajustements_usdt', 'total_usdt', 'regle_usdt', 'reste_usdt', 'emise_le', 'echeance'], ';');
            Invoice::query()->with('business')->where('mode', $mode)->orderBy('number')->lazy()->each(function (Invoice $i) use ($out) {
                fputcsv($out, [
                    $i->number, $i->business_id, $i->business->name, $i->period_start->toDateString(), $i->period_end->toDateString(),
                    $i->status->value, Usdt::fromUnits($i->subtotal), Usdt::fromUnits($i->adjustments), Usdt::fromUnits($i->total),
                    Usdt::fromUnits($i->amount_paid), Usdt::fromUnits($i->outstanding()), $i->issued_at?->toIso8601String(), $i->due_at?->toIso8601String(),
                ], ';');
            });
            fclose($out);
        }, "kassa-factures-{$mode}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function transition(InvoiceStatusService $statuses, Invoice $invoice, InvoiceStatus $to, string $reason): JsonResponse|InvoiceResource
    {
        try {
            return new InvoiceResource($statuses->transition($invoice, $to, $reason));
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }
}
