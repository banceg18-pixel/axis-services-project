<?php

namespace App\Domain\Payment\Events;

use App\Models\PaymentRequest;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Le commerçant accepte un paiement insuffisant (statut underpaid final, underpaid_accepted_at renseigné).
 * Émis après commit. Écouteur attendu : commissions (base = montant reçu, docs/BLOCKCHAIN_DESIGN.md §8.1).
 */
final class UnderpaidAccepted
{
    use Dispatchable;

    public function __construct(public readonly PaymentRequest $paymentRequest) {}
}
