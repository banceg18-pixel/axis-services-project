<?php

/*
| Constantes métier de Kassa. Aucune valeur métier ne doit être codée en dur ailleurs.
| Les paramètres qu'un administrateur peut modifier à chaud (adresse de réception des
| commissions, taux, cycles) vivent dans platform_settings / fee_rules ; les valeurs
| ci-dessous ne sont que les valeurs initiales.
| Voir docs/BLOCKCHAIN_DESIGN.md et docs/DECISIONS.md.
*/

return [

    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    'usdt' => [
        // 1 USDT = 10^6 unités de base. Vérifié au démarrage contre decimals() du contrat.
        'decimals' => 6,
    ],

    'tron' => [
        // null | simulated | trongrid
        'provider' => env('KASSA_TRON_PROVIDER', 'null'),
        'network' => env('KASSA_TRON_NETWORK', 'tron-mainnet'),
        'usdt_contract' => env('KASSA_USDT_CONTRACT') ?: null,

        'trongrid' => [
            'url' => env('KASSA_TRONGRID_URL', 'https://api.trongrid.io'),
            'api_key' => env('KASSA_TRONGRID_API_KEY') ?: null,
            'timeout_seconds' => 10,
        ],

        'confirmation' => [
            // Finalité = bloc solidifié + N blocs supplémentaires (D-008).
            'extra_blocks' => (int) env('KASSA_CONFIRMATION_EXTRA_BLOCKS', 0),
            'solidification_timeout_seconds' => (int) env('KASSA_SOLIDIFICATION_TIMEOUT_SECONDS', 600),
        ],

        'late_payment_grace_hours' => (int) env('KASSA_LATE_PAYMENT_GRACE_HOURS', 72),
        'reconciliation_lookback_hours' => (int) env('KASSA_RECONCILIATION_LOOKBACK_HOURS', 6),
    ],

    // Le simulateur n'est jamais disponible en production, quelle que soit la variable.
    'simulator_enabled' => env('APP_ENV') !== 'production'
        && filter_var(env('KASSA_SIMULATOR_ENABLED', false), FILTER_VALIDATE_BOOL),

    'payments' => [
        'default_expiry_minutes' => (int) env('KASSA_PAYMENT_DEFAULT_EXPIRY_MINUTES', 30),
        'min_expiry_minutes' => 5,
        'max_expiry_minutes' => 60 * 24 * 7,
        // Montant unique (D-005) : suffixe multiple de step, entre step et max (unités de base).
        'unique_amount_step_units' => (int) env('KASSA_UNIQUE_AMOUNT_STEP_UNITS', 100),
        'unique_amount_max_units' => (int) env('KASSA_UNIQUE_AMOUNT_MAX_UNITS', 99900),
        'metadata_max_keys' => 20,
        'metadata_max_bytes' => 4096,
    ],

    'fees' => [
        // 200 bps = 2 % : valeur de démonstration, pas un tarif approuvé (O-001).
        'default_rate_bps' => (int) env('KASSA_FEE_DEFAULT_RATE_BPS', 200),
    ],

    'billing' => [
        // weekly | monthly
        'cycle' => env('KASSA_BILLING_CYCLE', 'monthly'),
        'due_days' => (int) env('KASSA_INVOICE_DUE_DAYS', 14),
    ],

];
