<?php

// Paramètres du module développeurs : clés API, idempotence, webhooks sortants, administration.
return [

    'api_keys' => [
        'rate_limit_per_minute' => (int) env('KASSA_API_RATE_LIMIT_PER_MINUTE', 100),
        'roll_grace_hours' => 24,
        'scopes' => [
            'payment_requests:read',
            'payment_requests:write',
            'transactions:read',
            'invoices:read',
            'fees:read',
            'webhooks:read',
            'webhooks:write',
        ],
        'log_retention_days' => 90,
    ],

    'idempotency' => [
        'retention_hours' => 24,
        'lock_seconds' => 60,
    ],

    'webhooks' => [
        'timeout_seconds' => 10,
        // Délais entre tentatives (secondes) : 1 min, 5 min, 30 min, 2 h, 6 h, 12 h, 24 h.
        'backoff' => [60, 300, 1800, 7200, 21600, 43200, 86400],
        'disable_after_failing_hours' => 72,
        'response_excerpt_bytes' => 1024,
        'signature_tolerance_seconds' => 300,
        // Refus des réseaux privés/locaux (protection SSRF). Toujours actif en production.
        'block_private_networks' => env('APP_ENV') === 'production'
            || filter_var(env('KASSA_WEBHOOKS_BLOCK_PRIVATE_NETWORKS', false), FILTER_VALIDATE_BOOL),
        'events' => [
            'payment.created', 'payment.detected', 'payment.confirmed', 'payment.underpaid', 'payment.overpaid',
            'payment.expired', 'payment.failed', 'payment.cancelled', 'payment.review_required',
            'invoice.issued', 'invoice.partially_paid', 'invoice.paid', 'invoice.overdue',
        ],
    ],

    'admin' => [
        // Liste d'IP autorisées pour /api/admin (séparées par des virgules). Vide = pas de restriction.
        'ip_allowlist' => array_values(array_filter(array_map('trim', explode(',', (string) env('KASSA_ADMIN_IP_ALLOWLIST', ''))))),
    ],

];
