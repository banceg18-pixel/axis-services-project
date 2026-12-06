# Déploiement de Kassa

Guide de mise en production du backend Laravel et du frontend (SPA Vite). Il complète
[INSTALLATION.md](INSTALLATION.md) (environnement local). **Aucun domaine ni serveur n'est supposé
déjà disponible** : adaptez les valeurs à votre infrastructure.

> ⚠️ Avant toute mise en production commerciale, les exigences réglementaires des pays visés
> doivent être étudiées (voir [SECURITY.md](SECURITY.md) et la section « Règles commerciales » de la
> spécification). Les documents juridiques et la politique tarifaire sont **à valider**.

## 1. Prérequis serveur

- PHP 8.3+ avec extensions `pdo_pgsql`, `bcmath`, `redis` (ou `predis`), `mbstring`, `openssl`, `gmp`.
- PostgreSQL 16+.
- Redis 7+ (files d'attente, cache, sessions).
- Node 20+ et un serveur web (Nginx/Caddy) servant les fichiers statiques du frontend.
- Un service SMTP (vérification d'e-mail, réinitialisation de mot de passe, relances de facture).
- HTTPS obligatoire (cookies Sanctum `Secure`, en-têtes de sécurité).

## 2. Domaines et HTTPS

- Choisissez un domaine pour l'API (ex. `api.kassa.example`) et un pour le frontend (ex. `app.kassa.example`).
- Les pages de paiement hébergées sont servies par le frontend : `https://app.kassa.example/pay/{reference}`.
- Terminez TLS au niveau du reverse proxy ; redirigez HTTP → HTTPS.
- Renseignez `APP_URL`, `FRONTEND_URL`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`,
  `SESSION_SECURE_COOKIE=true` en conséquence.

## 3. Variables d'environnement

Partez de [`backend/.env.example`](../backend/.env.example). Points de production :

```
APP_ENV=production
APP_DEBUG=false
APP_KEY=            # php artisan key:generate (une seule fois)
APP_URL=https://api.kassa.example
FRONTEND_URL=https://app.kassa.example
SANCTUM_STATEFUL_DOMAINS=app.kassa.example
SESSION_DOMAIN=.kassa.example
SESSION_SECURE_COOKIE=true

DB_CONNECTION=pgsql ; DB_HOST=… ; DB_DATABASE=… ; DB_USERNAME=… ; DB_PASSWORD=…
REDIS_HOST=… ; REDIS_PASSWORD=… ; QUEUE_CONNECTION=redis ; CACHE_STORE=redis ; SESSION_DRIVER=redis
MAIL_MAILER=smtp ; MAIL_HOST=… ; MAIL_PORT=… ; MAIL_USERNAME=… ; MAIL_PASSWORD=…

# Blockchain — voir docs/BLOCKCHAIN_DESIGN.md
KASSA_TRON_PROVIDER=trongrid
KASSA_TRON_NETWORK=tron-mainnet
KASSA_TRONGRID_API_KEY=…                 # obtenu sur trongrid.io, jamais committé
KASSA_USDT_CONTRACT=…                     # contrat USDT TRC-20, à vérifier sur la page officielle de Tether
KASSA_SIMULATOR_ENABLED=false            # forcé à false quand APP_ENV=production
KASSA_FEE_DEFAULT_RATE_BPS=…             # taux réel validé (200 = 2 %, valeur de démonstration)
KASSA_BILLING_CYCLE=… ; KASSA_INVOICE_DUE_DAYS=…
```

Tous les secrets vivent dans l'environnement ou un gestionnaire de secrets, **jamais dans le code**.
Si `KASSA_TRON_PROVIDER=null` ou si le contrat USDT n'est pas configuré, la surveillance est désactivée
et aucun paiement ne peut être présenté comme confirmé (état « configuration manquante »).

## 4. Backend (Laravel)

```bash
composer install --no-dev --optimize-autoloader
php artisan key:generate --force      # uniquement si APP_KEY est vide
php artisan migrate --force           # jamais de migration destructive sans sauvegarde (voir BACKUP.md)
php artisan config:cache
php artisan route:cache
php artisan event:cache
```

Créez l'administrateur initial de façon sécurisée (mot de passe non passé en argument de shell) :

```bash
php artisan kassa:create-admin
```

## 5. Files d'attente et planificateur

Deux processus permanents sont indispensables (via systemd, supervisor ou l'orchestrateur) :

```bash
php artisan queue:work redis --queue=default --sleep=1 --tries=3 --max-time=3600
php artisan schedule:work         # ou une entrée cron : * * * * * php artisan schedule:run
```

Le planificateur orchestre la surveillance blockchain et la facturation
(voir `backend/routes/schedule/*`) : `payments:poll` (30 s), `payments:finality` (15 s),
`payments:expire` (1 min), `payments:reconcile` (10 min), `GenerateInvoices` (01:00),
`RunDunning` (08:00), `RetryPendingSettlements` (1 min), `kassa:webhooks:dispatch-due` (1 min),
`kassa:developer:purge` (horaire). Prévoyez un worker dédié si le volume de webhooks le justifie.

## 6. Frontend (SPA)

```bash
cd frontend
npm ci
# Le client appelle l'API en même origine via /api : servez le frontend derrière le même proxy
# que l'API, ou configurez le reverse proxy pour router /api et /sanctum vers le backend.
npm run build        # produit frontend/dist/
```

Servez `frontend/dist/` en statique avec repli SPA (toute route inconnue → `index.html`).
Exemple Nginx : `try_files $uri /index.html;`, et `location /api/ { proxy_pass http://backend; }`.

## 7. Vérifications post-déploiement

- `GET /api/admin/health` (public) répond et ne signale pas le fournisseur blockchain en panne.
- Inscription → e-mail de vérification reçu → connexion → espace commerçant accessible.
- En **test** uniquement : créer une demande, simuler un paiement, vérifier la confirmation.
- Les en-têtes de sécurité (CSP, HSTS), le CORS strict et les cookies `Secure`/`HttpOnly` sont présents.
- Les journaux ne contiennent ni secret ni clé.

## 8. Retour arrière

- Conservez la version précédente (code + `vendor/` + `dist/`) pour un basculement rapide.
- Avant toute migration : **sauvegarde** (voir [BACKUP.md](BACKUP.md)). Testez le rollback des migrations
  sur une copie, jamais directement en production.
- En cas d'échec : rebasculer le reverse proxy vers la version précédente, puis diagnostiquer.
- Ne lancez **jamais** de migration destructive sur la base de production sans sauvegarde vérifiée
  et validation explicite.
