<?php

it('utilise 6 décimales pour l\'USDT', function () {
    expect(config('kassa.usdt.decimals'))->toBe(6);
});

it('n\'invente aucun contrat USDT ni clé fournisseur par défaut', function () {
    $config = require base_path('config/kassa.php');

    expect($config['tron']['usdt_contract'])->toBeNull()
        ->and($config['tron']['trongrid']['api_key'])->toBeNull();
})->skip(fn () => filled(env('KASSA_USDT_CONTRACT')) || filled(env('KASSA_TRONGRID_API_KEY')),
    'Un contrat ou une clé est défini dans l\'environnement de test.');

it('garde les paramètres métier sous forme d\'entiers', function () {
    expect(config('kassa.fees.default_rate_bps'))->toBeInt()
        ->and(config('kassa.payments.unique_amount_step_units'))->toBeInt()
        ->and(config('kassa.payments.unique_amount_max_units'))->toBeInt()
        ->and(config('kassa.payments.unique_amount_max_units') % config('kassa.payments.unique_amount_step_units'))->toBe(0);
});
