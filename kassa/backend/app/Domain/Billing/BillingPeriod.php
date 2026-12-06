<?php

namespace App\Domain\Billing;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/** Périodes de facturation (dates calendaires incluses) selon le cycle : semaine ISO ou mois civil. */
final class BillingPeriod
{
    private function __construct(public readonly CarbonImmutable $start, public readonly CarbonImmutable $end) {}

    public static function containing(CarbonInterface $date, string $cycle): self
    {
        $d = CarbonImmutable::parse($date)->startOfDay();

        return $cycle === 'weekly'
            ? new self($d->startOfWeek(CarbonInterface::MONDAY), $d->endOfWeek(CarbonInterface::SUNDAY)->startOfDay())
            : new self($d->startOfMonth(), $d->endOfMonth()->startOfDay());
    }

    /** Dernière période entièrement close à la date donnée. */
    public static function lastCompleted(CarbonInterface $now, string $cycle): self
    {
        $current = self::containing($now, $cycle);

        return self::containing($current->start->subDay(), $cycle);
    }

    /** Borne exclusive : début du jour suivant la fin de période. */
    public function endExclusive(): CarbonImmutable
    {
        return $this->end->addDay()->startOfDay();
    }
}
