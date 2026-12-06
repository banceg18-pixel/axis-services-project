<?php

/*
| Routes HTTP de Kassa, une par module (chaque fichier est autonome) :
| - api/public.php     : page de paiement publique, webhooks fournisseur (sans session)
| - api/auth.php       : session SPA, profil, sécurité (Fortify gère login/register/2FA)
| - api/dashboard.php  : espace commerçant : entreprise, portefeuilles  (préfixe /api/dashboard)
| - api/payments.php   : demandes de paiement, transferts (dashboard + API v1)
| - api/billing.php    : commissions, factures, règlements (dashboard + API v1)
| - api/developer.php  : clés API, webhooks sortants, API v1 (préfixe /api/v1)
| - api/admin.php      : console d'administration (préfixe /api/admin)
*/

foreach (['public', 'auth', 'dashboard', 'payments', 'billing', 'developer', 'admin'] as $module) {
    $file = __DIR__."/api/{$module}.php";
    if (is_file($file)) {
        require $file;
    }
}
