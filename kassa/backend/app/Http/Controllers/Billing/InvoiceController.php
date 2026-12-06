<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Http\Resources\Billing\InvoiceResource;
use App\Models\Invoice;
use App\Support\CurrentBusiness;
use App\Support\Money\Usdt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class InvoiceController extends Controller
{
    public function __construct(private readonly CurrentBusiness $context) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'in:draft,issued,partially_paid,paid,overdue,cancelled,disputed'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        return InvoiceResource::collection(
            $this->scoped()
                ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
                ->latest('issued_at')->latest('number')
                ->paginate($filters['per_page'] ?? 25)
        );
    }

    public function show(string $invoice): InvoiceResource
    {
        return new InvoiceResource($this->find($invoice));
    }

    public function export(string $invoice): StreamedResponse
    {
        $invoice = $this->find($invoice);

        return response()->streamDownload(function () use ($invoice) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['facture', 'ecriture', 'type', 'reference_paiement', 'commande', 'base_usdt', 'taux_bps', 'montant_usdt', 'date'], ';');
            foreach ($invoice->items as $item) {
                $entry = $item->feeLedgerEntry;
                fputcsv($out, [
                    $invoice->number, $entry->id, $entry->type,
                    $entry->paymentRequest?->reference, $entry->paymentRequest?->merchant_order_ref,
                    Usdt::fromUnits($entry->base_amount), $entry->rate_bps, Usdt::fromUnits($item->amount),
                    $entry->created_at->toIso8601String(),
                ], ';');
            }
            fclose($out);
        }, "{$invoice->number}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function scoped()
    {
        return Invoice::query()
            ->where('business_id', $this->context->business()->id)
            ->where('mode', $this->context->mode);
    }

    private function find(string $id): Invoice
    {
        return $this->scoped()
            ->with(['items.feeLedgerEntry.paymentRequest', 'allocations.settlement'])
            ->findOrFail($id);
    }
}
