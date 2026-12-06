<?php

namespace App\Events;

use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use Illuminate\Foundation\Events\Dispatchable;

/** Émis à l'émission, au règlement et au retard d'une facture (webhooks invoice.*, notifications). */
final class InvoiceStatusChanged
{
    use Dispatchable;

    public function __construct(
        public readonly Invoice $invoice,
        public readonly ?InvoiceStatus $from,
        public readonly InvoiceStatus $to,
    ) {}
}
