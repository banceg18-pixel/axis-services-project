<?php

namespace App\Domain\Webhooks;

use App\Enums\InvoiceStatus;
use App\Enums\PaymentStatus;
use App\Models\Invoice;
use App\Models\PaymentRequest;
use App\Support\Money\Usdt;

/** Représentation publique des objets transmis dans les webhooks (aucune donnée interne). */
final class EventPayloads
{
    public static function paymentEventType(?PaymentStatus $from, PaymentStatus $to): ?string
    {
        return match ($to) {
            PaymentStatus::Pending => in_array($from, [null, PaymentStatus::Created], true) ? 'payment.created' : null,
            PaymentStatus::Detected => 'payment.detected',
            PaymentStatus::Confirmed => 'payment.confirmed',
            PaymentStatus::Underpaid => 'payment.underpaid',
            PaymentStatus::Overpaid => 'payment.overpaid',
            PaymentStatus::Expired => 'payment.expired',
            PaymentStatus::Failed => 'payment.failed',
            PaymentStatus::Cancelled => 'payment.cancelled',
            PaymentStatus::ReviewRequired => 'payment.review_required',
            PaymentStatus::Created, PaymentStatus::Confirming => null,
        };
    }

    public static function invoiceEventType(InvoiceStatus $to): ?string
    {
        return match ($to) {
            InvoiceStatus::Issued => 'invoice.issued',
            InvoiceStatus::PartiallyPaid => 'invoice.partially_paid',
            InvoiceStatus::Paid => 'invoice.paid',
            InvoiceStatus::Overdue => 'invoice.overdue',
            default => null,
        };
    }

    public static function payment(PaymentRequest $request): array
    {
        return [
            'object' => 'payment_request',
            'id' => $request->id,
            'reference' => $request->reference,
            'status' => $request->status->value,
            'mode' => $request->mode,
            'network' => 'tron-trc20',
            'currency' => 'USDT',
            'amount_requested' => Usdt::json($request->amount_requested),
            'amount_expected' => Usdt::json($request->amount_expected),
            'amount_received' => Usdt::json($request->amount_received ?? '0'),
            'merchant_order_ref' => $request->merchant_order_ref,
            'description' => $request->description,
            'metadata' => $request->metadata ?? (object) [],
            'hosted_url' => rtrim((string) config('kassa.frontend_url'), '/').'/pay/'.$request->reference,
            'return_url' => $request->return_url,
            'expires_at' => $request->expires_at?->toIso8601String(),
            'late_payment_watch_until' => $request->grace_until?->toIso8601String(),
            'detected_at' => $request->detected_at?->toIso8601String(),
            'confirmed_at' => $request->confirmed_at?->toIso8601String(),
            'created_at' => $request->created_at?->toIso8601String(),
        ];
    }

    public static function invoice(Invoice $invoice): array
    {
        return [
            'object' => 'invoice',
            'id' => $invoice->id,
            'number' => $invoice->number,
            'mode' => $invoice->getAttributes()['mode'] ?? 'live',
            'status' => $invoice->status->value,
            'currency' => 'USDT',
            'period_start' => $invoice->period_start?->toDateString(),
            'period_end' => $invoice->period_end?->toDateString(),
            'total' => Usdt::json($invoice->total),
            'amount_paid' => Usdt::json($invoice->amount_paid ?? '0'),
            'issued_at' => $invoice->issued_at?->toIso8601String(),
            'due_at' => $invoice->due_at?->toIso8601String(),
            'paid_at' => $invoice->paid_at?->toIso8601String(),
        ];
    }
}
