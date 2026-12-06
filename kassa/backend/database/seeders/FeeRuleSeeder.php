<?php

namespace Database\Seeders;

use App\Domain\Fees\FeeRuleResolver;
use Illuminate\Database\Seeder;

/** Règle de commission par défaut (config kassa.fees.default_rate_bps), marquée « valeur de démonstration ». */
class FeeRuleSeeder extends Seeder
{
    public function run(FeeRuleResolver $resolver): void
    {
        $resolver->ensureDefaultRule();
    }
}
