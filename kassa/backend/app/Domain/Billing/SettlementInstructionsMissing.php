<?php

namespace App\Domain\Billing;

use RuntimeException;

/** L'adresse de réception des commissions n'a pas été configurée par un super-administrateur. */
final class SettlementInstructionsMissing extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Instructions de règlement non configurées. Contactez le support Kassa.');
    }
}
