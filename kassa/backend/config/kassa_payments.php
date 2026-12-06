<?php

/*
| Paramètres du module Paiements (demandes, détection, attribution).
| Voir docs/BLOCKCHAIN_DESIGN.md. Les valeurs générales (réseau, contrat, finalité,
| montants uniques) sont dans config/kassa.php.
*/

return [

    // Montant maximal d'une demande : 1 000 000 USDT, en unités de base.
    'max_amount_units' => env('KASSA_PAYMENT_MAX_AMOUNT_UNITS', '1000000000000'),

    // Écart toléré entre reçu et attendu avant underpaid / overpaid (unités). Défaut : aucun.
    'amount_tolerance_units' => (int) env('KASSA_PAYMENT_AMOUNT_TOLERANCE_UNITS', 0),

    // Décalage d'horloge toléré entre la création d'une demande et l'horodatage du bloc.
    'clock_skew_seconds' => 120,

    // Recouvrement de la fenêtre de polling (minutes) pour ne rien manquer entre deux passages.
    'poll_overlap_minutes' => 5,

    // Webhook du fournisseur blockchain : sans secret, l'endpoint répond 404.
    'provider_webhook_secret' => env('KASSA_PROVIDER_WEBHOOK_SECRET') ?: null,
    'provider_webhook_signature_header' => env('KASSA_PROVIDER_WEBHOOK_SIGNATURE_HEADER', 'X-Kassa-Provider-Signature'),

    'trongrid' => [
        // Délais entre tentatives (ms) en cas d'erreur réseau, 429 ou 5xx.
        'retry_ms' => [200, 800, 3200],
        'page_limit' => 200,
        'max_pages' => 10,
    ],

    // Nombre d'échecs consécutifs avant de considérer le fournisseur dégradé.
    'degraded_after_failures' => 3,

];
