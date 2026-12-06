<?php

namespace App\Jobs\Payments;

use App\Domain\Payment\PaymentStateMachine;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Expire les demandes en attente arrivées à échéance. L'adresse reste surveillée pendant le délai
 * de grâce : un paiement tardif est détecté et envoyé en vérification manuelle.
 */
final class ExpirePaymentRequests implements ShouldQueue
{
    use Queueable;

    public function handle(PaymentStateMachine $stateMachine): void
    {
        PaymentRequest::where('status', PaymentStatus::Pending)
            ->where('expires_at', '<=', now())
            ->chunkById(200, function ($requests) use ($stateMachine) {
                foreach ($requests as $request) {
                    $stateMachine->transition($request, PaymentStatus::Expired, 'Délai de paiement écoulé.');
                }
            });
    }
}
