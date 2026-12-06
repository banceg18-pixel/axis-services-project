<?php

// Paramètres du module comptes / portefeuilles (docs/BLOCKCHAIN_DESIGN.md §4, docs/SECURITY.md §3).
return [

    // Contrôle des mots de passe compromis (envoie un préfixe de condensé à l'API HIBP).
    'password_uncompromised' => filter_var(env('KASSA_PASSWORD_UNCOMPROMISED', env('APP_ENV') !== 'testing'), FILTER_VALIDATE_BOOL),

    'password_min_length' => 12,

    // Délai de sécurité avant qu'une nouvelle adresse principale soit utilisable en production (D-022).
    'primary_wallet_delay_hours' => (int) env('KASSA_PRIMARY_WALLET_DELAY_HOURS', 24),

    'signature_challenge_ttl_minutes' => 15,

    'transfer_challenge_ttl_hours' => 24,

    // Défi micro-transfert : 1 TRX + aléa (en sun, 1 TRX = 10^6 sun).
    'transfer_challenge_base_sun' => 1_000_000,
    'transfer_challenge_max_extra_sun' => 999_999,

    'notification_defaults' => [
        'payment_confirmed' => true,
        'payment_review_required' => true,
        'invoice_issued' => true,
        'invoice_due' => true,
        'weekly_summary' => false,
    ],

];
