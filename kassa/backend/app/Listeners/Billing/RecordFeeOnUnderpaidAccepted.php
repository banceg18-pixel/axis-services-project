<?php

namespace App\Listeners\Billing;

use App\Domain\Fees\FeeLedger;
use App\Domain\Payment\Events\UnderpaidAccepted;

/**
 * Montant insuffisant accepté par le commerçant : commission sur le montant reçu.
 * L'événement est émis par le module Paiements (App\Domain\Payment\Events\UnderpaidAccepted).
 */
final class RecordFeeOnUnderpaidAccepted
{
    public function __construct(private readonly FeeLedger $ledger) {}

    public function handle(UnderpaidAccepted $event): void
    {
        $this->ledger->recordFee($event->paymentRequest, 'received');
    }
}
