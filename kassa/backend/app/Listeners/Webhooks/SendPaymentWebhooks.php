<?php

namespace App\Listeners\Webhooks;

use App\Domain\Webhooks\EventPayloads;
use App\Domain\Webhooks\WebhookDispatcher;
use App\Events\PaymentStatusChanged;

final class SendPaymentWebhooks
{
    public function __construct(private readonly WebhookDispatcher $dispatcher) {}

    public function handle(PaymentStatusChanged $event): void
    {
        $type = EventPayloads::paymentEventType($event->from, $event->to);
        if ($type === null) {
            return;
        }

        $request = $event->paymentRequest;
        $this->dispatcher->dispatch($request->business_id, $request->mode, $type, EventPayloads::payment($request));
    }
}
