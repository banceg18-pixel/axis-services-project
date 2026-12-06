<?php

namespace App\Domain\Payment\Exceptions;

use App\Enums\PaymentStatus;
use LogicException;

/** Transition hors du graphe docs/BLOCKCHAIN_DESIGN.md §7 : erreur de programmation ou action interdite. */
final class InvalidPaymentTransition extends LogicException
{
    public function __construct(public readonly PaymentStatus $from, public readonly PaymentStatus $to)
    {
        parent::__construct("Transition de statut interdite : {$from->value} → {$to->value}.");
    }
}
