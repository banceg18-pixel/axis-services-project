<?php

use App\Domain\Billing\BillingPeriod;
use App\Domain\Fees\FeeCalculator;
use App\Domain\Fees\FeeRuleResolver;
use App\Models\Business;
use App\Models\FeeRule;
use Carbon\CarbonImmutable;

function rule(int $bps, string $fixed = '0', string $min = '0'): FeeRule
{
    return new FeeRule(['rate_bps' => $bps, 'fixed_fee_units' => $fixed, 'min_fee_units' => $min]);
}

it('calcule 2 % de 100 USDT', function () {
    expect((string) (new FeeCalculator)->calculate(rule(200), '100000000'))->toBe('2000000');
});

it('arrondit au demi supérieur sur l\'unité', function () {
    $calc = new FeeCalculator;
    // 25 unités × 2 % = 0,5 → 1 ; 24 × 2 % = 0,48 → 0 ; 75 × 2 % = 1,5 → 2
    expect((string) $calc->calculate(rule(200), '25'))->toBe('1')
        ->and((string) $calc->calculate(rule(200), '24'))->toBe('0')
        ->and((string) $calc->calculate(rule(200), '75'))->toBe('2');
});

it('ajoute la part fixe et applique le minimum', function () {
    $calc = new FeeCalculator;
    expect((string) $calc->calculate(rule(100, '300000'), '10000000'))->toBe('400000')
        ->and((string) $calc->calculate(rule(100, '0', '500000'), '10000000'))->toBe('500000');
});

it('reste exact sur de très grands montants', function () {
    expect((string) (new FeeCalculator)->calculate(rule(250), '123456789012345678901234567'))
        ->toBe('3086419725308641972530864');
});

it('choisit la règle du commerçant puis la règle par défaut selon la fenêtre de validité', function () {
    $business = Business::create(['name' => 'B', 'status' => 'active']);
    $other = Business::create(['name' => 'C', 'status' => 'active']);
    FeeRule::create(['scope' => 'default', 'rate_bps' => 200, 'valid_from' => '2026-01-01', 'valid_to' => '2026-06-01']);
    FeeRule::create(['scope' => 'default', 'rate_bps' => 150, 'valid_from' => '2026-06-01']);
    FeeRule::create(['scope' => 'business', 'business_id' => $business->id, 'rate_bps' => 90, 'valid_from' => '2026-03-01', 'valid_to' => '2026-04-01']);

    $resolver = new FeeRuleResolver;
    expect($resolver->resolve($business, CarbonImmutable::parse('2026-02-15'))->rate_bps)->toBe(200)
        ->and($resolver->resolve($business, CarbonImmutable::parse('2026-03-15'))->rate_bps)->toBe(90)
        ->and($resolver->resolve($business, CarbonImmutable::parse('2026-04-01'))->rate_bps)->toBe(200)
        ->and($resolver->resolve($business, CarbonImmutable::parse('2026-06-01'))->rate_bps)->toBe(150)
        ->and($resolver->resolve($other, CarbonImmutable::parse('2026-03-15'))->rate_bps)->toBe(200);
});

it('crée la règle par défaut de démonstration si aucune n\'existe', function () {
    $rule = (new FeeRuleResolver)->resolve(Business::create(['name' => 'B', 'status' => 'active']), now());

    expect($rule->rate_bps)->toBe((int) config('kassa.fees.default_rate_bps'))
        ->and($rule->isDemo())->toBeTrue()
        ->and(FeeRule::count())->toBe(1);
});

it('découpe les périodes mensuelles et hebdomadaires', function () {
    $monthly = BillingPeriod::lastCompleted(CarbonImmutable::parse('2026-10-15 10:00'), 'monthly');
    $weekly = BillingPeriod::lastCompleted(CarbonImmutable::parse('2026-10-29 10:00'), 'weekly'); // jeudi

    expect($monthly->start->toDateString())->toBe('2026-09-01')
        ->and($monthly->end->toDateString())->toBe('2026-09-30')
        ->and($weekly->start->toDateString())->toBe('2026-10-19')
        ->and($weekly->end->toDateString())->toBe('2026-10-25')
        ->and($weekly->endExclusive()->toDateString())->toBe('2026-10-26');
});
