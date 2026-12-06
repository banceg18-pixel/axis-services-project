<?php

namespace App\Listeners\Billing;

use App\Domain\Fees\FeeLedger;
use App\Events\PaymentStatusChanged;

/** Enregistre la commission d'un paiement confirmé ou excédentaire (base : montant demandé). Idempotent. */
final class RecordFeeOnPaymentConfirmed
{
    public function __construct(private readonly FeeLedger $ledger) {}

    public function handle(PaymentStatusChanged $event): void
    {
        if ($event->to->isFeeable()) {
            $this->ledger->recordFee($event->paymentRequest, 'requested');
        }
    }
}
