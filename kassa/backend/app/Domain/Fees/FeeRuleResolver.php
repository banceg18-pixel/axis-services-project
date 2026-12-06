<?php

namespace App\Domain\Fees;

use App\Models\Business;
use App\Models\FeeRule;
use Carbon\CarbonInterface;

/**
 * Règle de commission en vigueur à une date : override du commerçant, sinon règle par défaut.
 * Fenêtre de validité : valid_from ≤ t < valid_to (valid_to null = ouverte).
 */
final class FeeRuleResolver
{
    public function resolve(Business $business, CarbonInterface $at): FeeRule
    {
        return $this->activeRule('business', $business->id, $at)
            ?? $this->activeRule('default', null, $at)
            ?? $this->ensureDefaultRule();
    }

    public function activeRule(string $scope, ?string $businessId, CarbonInterface $at): ?FeeRule
    {
        return FeeRule::query()
            ->where('scope', $scope)
            ->when($businessId, fn ($q) => $q->where('business_id', $businessId), fn ($q) => $q->whereNull('business_id'))
            ->where('valid_from', '<=', $at)
            ->where(fn ($q) => $q->whereNull('valid_to')->orWhere('valid_to', '>', $at))
            ->latest('valid_from')
            ->first();
    }

    /**
     * Aucune règle en base : crée la règle par défaut depuis la configuration, datée du début
     * de l'ère pour couvrir toute confirmation. Valeur de démonstration, non approuvée (O-001).
     */
    public function ensureDefaultRule(): FeeRule
    {
        return FeeRule::query()->where('scope', 'default')->oldest('valid_from')->first()
            ?? FeeRule::create([
                'scope' => 'default',
                'rate_bps' => (int) config('kassa.fees.default_rate_bps'),
                'fixed_fee_units' => '0',
                'min_fee_units' => '0',
                'valid_from' => '2000-01-01 00:00:00',
                'reason' => FeeRule::DEMO_REASON,
            ]);
    }
}
