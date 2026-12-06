<?php

namespace App\Domain\Billing;

use Brick\Math\BigInteger;
use Illuminate\Contracts\Database\Query\Builder as QueryBuilder;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;

/** Sommes exactes de colonnes NUMERIC(38,0) : PostgreSQL renvoie une chaîne, jamais un float. */
final class Units
{
    public static function sum(Builder|Relation|QueryBuilder $query, string $column): BigInteger
    {
        $value = (string) ($query->sum($column) ?: '0');

        return BigInteger::of(explode('.', $value)[0]);
    }
}
