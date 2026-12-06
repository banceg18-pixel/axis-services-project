<?php

/*
| Valeurs initiales de la politique de facturation (docs/BLOCKCHAIN_DESIGN.md §8).
| Un administrateur peut les remplacer à chaud (PlatformSettings::BILLING_POLICY) ;
| ce sont des valeurs de démonstration, non approuvées (O-002, O-003).
*/

return [
    'policy' => [
        // weekly | monthly
        'cycle' => env('KASSA_BILLING_CYCLE', 'monthly'),
        'due_days' => (int) env('KASSA_INVOICE_DUE_DAYS', 14),
        // En dessous, pas de facture : les écritures sont reportées sur la période suivante.
        'minimum_units' => '0',
        // Relances en jours relatifs à l'échéance (négatif = avant).
        'reminder_offsets_days' => [-3, 0, 3, 7],
        'suspension_enabled' => false,
        'suspension_after_days' => 15,
    ],

    'settlements' => [
        // Tentatives « transaction introuvable » avant rejet automatique.
        'max_verification_attempts' => 10,
        // Délai minimal entre deux vérifications d'un même règlement.
        'retry_after_seconds' => 60,
    ],
];
