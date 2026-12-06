<?php

namespace App\Listeners\Webhooks;

use App\Domain\Webhooks\EventPayloads;
use App\Domain\Webhooks\WebhookDispatcher;
use App\Events\InvoiceStatusChanged;

/** Événements de facture : envoyés aux points de terminaison du mode de la facture (« live » par défaut). */
final class SendInvoiceWebhooks
{
    public function __construct(private readonly WebhookDispatcher $dispatcher) {}

    public function handle(InvoiceStatusChanged $event): void
    {
        $type = EventPayloads::invoiceEventType($event->to);
        if ($type === null) {
            return;
        }

        $mode = $event->invoice->getAttributes()['mode'] ?? 'live';
        $this->dispatcher->dispatch($event->invoice->business_id, $mode, $type, EventPayloads::invoice($event->invoice));
    }
}
