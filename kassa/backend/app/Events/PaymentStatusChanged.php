<?php

namespace App\Events;

use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Émis après chaque transition validée et enregistrée (dans la transaction SQL, via afterCommit).
 * Écouteurs : commissions (statuts facturables), webhooks sortants, notifications.
 */
final class PaymentStatusChanged
{
    use Dispatchable;

    public function __construct(
        public readonly PaymentRequest $paymentRequest,
        public readonly ?PaymentStatus $from,
        public readonly PaymentStatus $to,
    ) {}
}
