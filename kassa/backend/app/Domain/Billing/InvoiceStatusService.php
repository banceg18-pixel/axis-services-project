<?php

namespace App\Domain\Billing;

use App\Domain\Audit\AuditLogger;
use App\Enums\InvoiceStatus;
use App\Events\InvoiceStatusChanged;
use App\Models\Invoice;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/** Transitions de statut des factures : validées, historisées dans l'audit, notifiées après commit. */
final class InvoiceStatusService
{
    private const TRANSITIONS = [
        'draft' => ['issued', 'cancelled'],
        'issued' => ['partially_paid', 'paid', 'overdue', 'cancelled', 'disputed'],
        'partially_paid' => ['paid', 'overdue', 'disputed'],
        'overdue' => ['paid', 'disputed'],
        'disputed' => ['issued', 'partially_paid', 'overdue', 'paid', 'cancelled'],
        'paid' => [],
        'cancelled' => [],
    ];

    public function __construct(private readonly AuditLogger $audit) {}

    public function canTransition(InvoiceStatus $from, InvoiceStatus $to): bool
    {
        return in_array($to->value, self::TRANSITIONS[$from->value], true);
    }

    public function transition(Invoice $invoice, InvoiceStatus $to, ?string $reason = null, array $attributes = []): Invoice
    {
        $from = $invoice->status;
        if ($from === $to) {
            if ($attributes) {
                $invoice->update($attributes);
            }

            return $invoice;
        }
        if (! $this->canTransition($from, $to)) {
            throw new InvalidArgumentException("Transition de facture interdite : {$from->value} → {$to->value}.");
        }

        $invoice->update(['status' => $to] + $attributes);
        $this->audit->record('invoice.status_changed', $invoice, $reason, ['status' => $from->value], ['status' => $to->value], $invoice->business_id);

        DB::afterCommit(fn () => InvoiceStatusChanged::dispatch($invoice, $from, $to));

        return $invoice;
    }

    /** Statut cohérent avec le montant réglé (paiement partiel ou complet), sans quitter « contestée ». */
    public function syncWithPayments(Invoice $invoice): Invoice
    {
        if (! $invoice->isOpen()) {
            return $invoice;
        }

        $outstanding = $invoice->outstanding();
        if ($outstanding->isZero()) {
            return $this->transition($invoice, InvoiceStatus::Paid, null, ['paid_at' => now()]);
        }
        if ($invoice->status === InvoiceStatus::Issued && $invoice->amount_paid !== '0') {
            return $this->transition($invoice, InvoiceStatus::PartiallyPaid);
        }

        return $invoice;
    }
}
