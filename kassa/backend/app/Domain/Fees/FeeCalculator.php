<?php

namespace App\Domain\Fees;

use App\Models\FeeRule;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;

/** Seul endroit où une commission est calculée : max(minimum, base × taux arrondi HALF_UP + fixe). */
final class FeeCalculator
{
    public function calculate(FeeRule $rule, BigInteger|string $baseUnits): BigInteger
    {
        $fee = Usdt::applyBps($baseUnits, $rule->rate_bps)->plus(Usdt::units($rule->fixed_fee_units));

        return BigInteger::max($fee, Usdt::units($rule->min_fee_units));
    }
}
