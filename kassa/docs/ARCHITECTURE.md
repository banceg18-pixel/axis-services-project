# Kassa — Architecture

> Statut : brouillon phase 1. Versions exactes figées à l'initialisation (phase 2) et consignées dans `DECISIONS.md`.

## 1. Vue d'ensemble

```
                 ┌──────────────────────────┐
  Navigateur ───►│ Frontend SPA (React/Vite) │  site public · dashboard · admin · /pay/{ref}
                 └────────────┬─────────────┘
                              │ HTTPS (cookie Sanctum SPA + CSRF)
  Intégrateurs ──── HTTPS ───►│ (Bearer clé API)
                 ┌────────────▼─────────────┐        ┌───────────────────────┐
                 │ Backend Laravel (API v1) │◄──────►│ PostgreSQL            │
                 │  ├ HTTP (controllers)    │        └───────────────────────┘
                 │  ├ Domain services       │        ┌───────────────────────┐
                 │  ├ Jobs / Queue workers  │◄──────►│ Redis (queue, cache,  │
                 │  └ Scheduler             │        │ rate limit, locks)    │
                 └────┬──────────────┬──────┘        └───────────────────────┘
                      │              │
        ┌─────────────▼───┐   ┌──────▼────────────────┐
        │ Fournisseur TRON │   │ SMTP / e-mail         │
        │ (TronGrid + 2nd) │   └───────────────────────┘
        └─────────────────┘
                      ▲
                      │ webhooks fournisseur (optionnel, signés)
                      │
        Endpoints commerçants ◄── webhooks sortants signés HMAC
```

## 2. Choix de stack

| Couche | Choix | Raison |
|---|---|---|
| Frontend | React + TypeScript strict + **Vite** + React Router | SPA indépendante, déploiement statique simple ; pas de besoin SSR (le site public peut être pré-rendu plus tard) |
| UI | Tailwind CSS mappé sur les **tokens Kassa** + composants maison `ks-*` portés en React ; primitives Radix (via shadcn/ui) pour dialog, dropdown, popover, tooltip, tabs | Accessibilité des primitives sans imposer le style shadcn par défaut |
| Données | TanStack Query, React Hook Form + Zod | Cache serveur, formulaires typés |
| Graphiques | Recharts | Maintenu, suffisant pour histogrammes / courbes |
| Icônes | Lucide | La référence l'autorise explicitement (« style proche ») |
| QR | `qrcode` (génération côté client à partir des données renvoyées par le serveur) | |
| Backend | **Laravel** (dernière version stable) sur **PHP 8.3+** | PHP 8.3 installé localement |
| Auth | Laravel Fortify (flux auth + 2FA TOTP) + Sanctum (session SPA) | Standard Laravel, testé |
| BDD | PostgreSQL 16+ (Docker en local) | `NUMERIC`, contraintes, index partiels |
| Queue / cache | Redis | Jobs, verrous distribués, rate limiting |
| Maths | `brick/math` (BigDecimal/BigInteger) | Aucun float dans les calculs monétaires |
| TRON | Client HTTP maison derrière une interface + `kornrunner/keccak`/`simplito/elliptic-php` pour vérification de signature d'adresse | Couche fournisseur remplaçable |
| Tests | Pest (backend), Vitest + Testing Library (frontend), Playwright (E2E) | |
| Dev env | Docker Compose : postgres, redis, mailpit | Reproductible |

## 3. Organisation du dépôt

```
KASSA/
├── backend/                 Laravel
│   ├── app/
│   │   ├── Domain/          Modules métier (voir §4) — services, actions, enums, events
│   │   ├── Http/            Controllers fins, FormRequests, Resources, Middleware
│   │   ├── Jobs/
│   │   └── Infrastructure/  Blockchain providers, webhooks sortants, mail
│   ├── config/kassa.php     Toutes les constantes métier configurables
│   ├── database/migrations/
│   └── tests/{Unit,Feature}/
├── frontend/
│   └── src/
│       ├── app/             Router, providers, layouts (Public, Merchant, Admin, Pay)
│       ├── design-system/   tokens.css, composants ks-* en React
│       ├── features/        auth, onboarding, payments, wallets, fees, invoices, api-keys, webhooks, admin…
│       ├── lib/             api client, money formatters, zod schemas
│       └── pages/
├── e2e/                     Playwright
├── docs/
├── design-reference/        Copie de la référence visuelle (lecture seule)
└── docker-compose.yml
```

## 4. Modules backend (`app/Domain`)

| Module | Responsabilité | Services clés |
|---|---|---|
| `Identity` | Utilisateurs, 2FA, sessions | Fortify actions |
| `Business` | Entreprises, membres, statut (actif/suspendu) | `BusinessSuspensionService` |
| `Wallet` | Adresses TRON, validation, vérification de contrôle | `TronAddress` (value object), `WalletVerificationService` |
| `Payment` | Demandes, paiements, machine d'états, attribution | `PaymentRequestService`, `PaymentStateMachine`, `PaymentMatcher`, `UniqueAmountAllocator` |
| `Blockchain` | Ingestion d'événements, vérification, réconciliation | `TronProvider` (interface), `TransferVerifier`, `ReconciliationService` |
| `Fees` | Règles de commission, registre | `FeeCalculator`, `FeeLedger` |
| `Billing` | Factures, règlements, relances | `InvoiceGenerator`, `SettlementVerifier`, `DunningService` |
| `Developer` | Clés API, idempotence | `ApiKeyService`, `IdempotencyStore` |
| `Webhooks` | Endpoints, livraisons, signatures | `WebhookDispatcher`, `WebhookSigner` |
| `Notifications` | In-app + e-mail | Laravel Notifications |
| `Admin` | RBAC admin, actions manuelles | `ManualReconciliationService` |
| `Audit` | Journal d'audit append-only | `AuditLogger` |

Règle : **les controllers n'ont aucune logique métier** ; tout calcul financier est dans un seul service testé.

## 5. Authentification et autorisation

- **Dashboard / admin** : session cookie Sanctum SPA (même domaine parent), CSRF, `SameSite=Lax`, `HttpOnly`, `Secure`.
- **API intégrateurs** : `Authorization: Bearer kssa_live_…` / `kssa_test_…`. Clé = préfixe public + secret ; stockage `sha256(secret)` (clé à haute entropie → hash rapide approprié, comparaison constante). Scopes : `payment_requests:read|write`, `transactions:read`, `invoices:read`, `webhooks:write`.
- **Admins** : table `users` avec `is_staff` + rôles via `admin_roles`/`admin_permissions` ; 2FA **obligatoire** pour le staff ; routes `/api/admin/*` séparées par middleware.
- Policies Laravel par ressource : toute requête est filtrée par `business_id` de l'utilisateur/clé. Les identifiants exposés sont des **ULID** (non séquentiels).

## 6. API REST v1 (aperçu)

Préfixe `/api/v1`, JSON, erreurs au format `{ "error": { "type", "code", "message", "param?" } }`, pagination par curseur.

| Méthode | Route | Auth |
|---|---|---|
| POST | `/payment-requests` (header `Idempotency-Key` requis) | clé API / session |
| GET | `/payment-requests`, `/payment-requests/{id}` | idem |
| POST | `/payment-requests/{id}/cancel` | idem |
| GET | `/transactions`, `/transactions/{id}` | idem |
| GET | `/fees`, `/invoices`, `/invoices/{id}` | idem |
| POST/GET/DELETE | `/webhook-endpoints` | idem |
| POST | `/webhook-endpoints/{id}/test` | idem |
| GET | `/public/pay/{reference}` | public, rate-limited, données minimales |
| POST | `/provider-webhooks/tron` | signature fournisseur |

Les routes du dashboard (`/api/dashboard/*`) et de l'admin (`/api/admin/*`) sont séparées des routes publiques d'intégration. Spécification complète : `docs/api/openapi.yaml` (phase 4).

## 7. Modèle de données

Tous les montants USDT sont stockés en **unités de base** (`1 USDT = 1 000 000 unités`) dans des colonnes `NUMERIC(38,0)`. Les taux en **points de base** (`INTEGER`, 200 = 2 %). Les clés primaires sont des `ULID` (`char(26)`). Les tables financières n'ont **pas de suppression physique**.

### 7.1 Tables et relations principales

```
users ─┬─< business_members >─ businesses ─┬─< wallet_addresses
       │                                   ├─< payment_requests ─┬─< payments >── blockchain_transfers
       │                                   │                     └─< payment_status_histories
       │                                   ├─< fee_ledger_entries >── payments
       │                                   ├─< invoices ─┬─< invoice_items >── fee_ledger_entries
       │                                   │             └─< invoice_settlements >── settlements
       │                                   ├─< settlements >── blockchain_transfers
       │                                   ├─< api_keys
       │                                   ├─< webhook_endpoints ─< webhook_deliveries
       │                                   └─ fee_rule (override optionnel)
       └─< notifications
blockchain_events (brut fournisseur)  ─► blockchain_transfers (normalisé, vérifié)
fee_rules · billing_policies · platform_settings · audit_logs · admin_roles · admin_permissions
idempotency_keys · api_request_logs · reconciliation_cases
```

### 7.2 Détail des tables critiques

**businesses** : `id`, `name`, `website`, `legal_name`, `country`, `billing_address`, `billing_email`, `status` (`active|suspended|closed`), `suspended_reason`, `mode_live_enabled`, timestamps.

**wallet_addresses** : `id`, `business_id`, `network` (`tron-mainnet`), `address` (Base58, 34 car.), `label`, `is_primary`, `verification_status` (`unverified|pending|verified|failed`), `verification_method` (`signature|micro_transfer`), `verification_challenge`, `verified_at`, `archived_at`.
- Unique partiel : un seul `is_primary = true` par `business_id` et réseau, hors archivées.
- Unique : (`network`, `address`) parmi les adresses non archivées **[À VALIDER : une adresse peut-elle appartenir à deux commerçants ? Recommandé : non]**.

**payment_requests** : `id`, `business_id`, `wallet_address_id`, `reference` (publique, 22 car. aléatoires, unique), `mode` (`test|live`), `merchant_order_ref`, `description`, `amount_requested` (unités), `amount_expected` (unités, = demandé + suffixe unique), `amount_received` (unités, cumul), `status`, `expires_at`, `grace_until`, `return_url`, `metadata` (jsonb, limité à 20 clés / 4 Ko), `fee_rule_snapshot` (jsonb), `idempotency_key_id`, timestamps.
- Index : (`wallet_address_id`, `amount_expected`, `status`) pour l'attribution.
- Contrainte d'exclusion : pas deux demandes **actives** sur la même adresse avec le même `amount_expected` (garantie par `UniqueAmountAllocator` + index unique partiel `WHERE status IN ('pending','detected','confirming','underpaid')`).

**blockchain_events** : charge brute reçue (polling ou webhook fournisseur) : `id`, `source`, `payload` (jsonb), `received_at`, `dedupe_key` (unique), `processed_at`, `error`.

**blockchain_transfers** : transfert TRC-20 **vérifié** : `id`, `network`, `tx_hash`, `log_index`, `contract_address`, `from_address`, `to_address`, `amount` (unités), `block_number`, `block_timestamp`, `tx_status` (`success|reverted`), `finality` (`seen|included|solidified`), `verified_at`, `verification_source`, `is_simulated` (bool, toujours `false` en live).
- **Unique (`network`, `tx_hash`, `log_index`)** : un transfert ne peut être ingéré qu'une fois.

**payments** : lien entre un transfert et une demande : `id`, `payment_request_id`, `blockchain_transfer_id` (**unique** : un transfert n'est attribué qu'à une demande), `amount` (unités), `attribution` (`auto_exact|auto_tolerance|manual`), `attributed_by`, `attribution_reason`.

**payment_status_histories** : `payment_request_id`, `from_status`, `to_status`, `reason`, `actor_type` (`system|user|admin|api`), `actor_id`, `created_at`. Append-only.

**fee_rules** : `id`, `scope` (`default|business`), `business_id?`, `rate_bps`, `fixed_fee_units`, `min_fee_units`, `valid_from`, `valid_to`, `created_by`, `reason`. Jamais modifiée : une nouvelle version clôt la précédente.

**fee_ledger_entries** : registre append-only : `id`, `business_id`, `type` (`fee|reversal|adjustment`), `payment_request_id?`, `fee_rule_id`, `base_amount`, `rate_bps`, `amount` (signé), `currency` (`USDT`), `invoice_id?`, `reverses_entry_id?`, `reason?`, `created_by?`, `created_at`.
- **Unique partiel (`payment_request_id`) WHERE type = 'fee'** : une seule commission par demande confirmée.

**invoices** : `id`, `business_id`, `number` (séquentiel par année, ex. `KSA-2026-000123`), `period_start`, `period_end`, `status` (`draft|issued|partially_paid|paid|overdue|cancelled|disputed`), `subtotal`, `adjustments`, `total`, `amount_paid`, `issued_at`, `due_at`, `notes_admin`.
**invoice_items** : `invoice_id`, `fee_ledger_entry_id` (**unique** : une écriture n'est facturée qu'une fois), `amount`.

**settlements** (règlements du commerçant vers Kassa) : `id`, `business_id`, `submitted_tx_hash`, `blockchain_transfer_id?`, `amount`, `status` (`submitted|verifying|confirmed|rejected|review_required`), `submitted_by`, `verified_at`, `rejection_reason`.
- Unique (`submitted_tx_hash`) : un hash ne peut servir qu'une fois.
**invoice_settlements** : allocation d'un règlement à une ou plusieurs factures (`amount_allocated`). Le reliquat non alloué constitue un **crédit** (trop-perçu) visible, imputable sur la facture suivante.

**api_keys** : `id`, `business_id`, `mode`, `name`, `prefix` (affiché), `secret_hash`, `last_four`, `scopes` (jsonb), `last_used_at`, `revoked_at`, `expires_at`.

**idempotency_keys** : `business_id`, `key`, `request_hash`, `response_status`, `response_body`, `locked_until`, `created_at` — unique (`business_id`, `key`), rétention 24 h. Même clé + corps différent → `409`.

**webhook_endpoints** : `id`, `business_id`, `mode`, `url` (HTTPS obligatoire en live), `events` (jsonb), `secret_encrypted`, `status` (`active|disabled`), `consecutive_failures`, `disabled_at`.
**webhook_deliveries** : `id`, `webhook_endpoint_id`, `event_id` (ULID, `evt_…`), `event_type`, `payload`, `attempt`, `next_attempt_at`, `response_status`, `response_excerpt` (tronqué), `delivered_at`, `failed_at`.

**audit_logs** : append-only : `actor_type`, `actor_id`, `action`, `subject_type`, `subject_id`, `reason`, `before` / `after` (jsonb, sans secrets), `ip`, `user_agent`, `created_at`. Aucun `UPDATE`/`DELETE` (révoqué au niveau des droits SQL en production).

**reconciliation_cases** : transferts non attribués ou ambigus : `blockchain_transfer_id`, `candidate_payment_request_ids` (jsonb), `status` (`open|resolved|dismissed`), `resolution`, `resolved_by`, `reason`.

**platform_settings** : clé/valeur typée et auditée (adresse de réception des commissions, politique de confirmation, cycle de facturation, règles de relance/suspension).

## 8. Traitements asynchrones

| Job / tâche | Fréquence | Rôle |
|---|---|---|
| `PollWalletTransfers` | toutes les 15–30 s par adresse ayant des demandes actives | Récupère les transferts TRC-20 entrants via le fournisseur |
| `IngestBlockchainEvent` | à la réception | Normalise, déduplique, vérifie, attribue |
| `AdvanceFinality` | toutes les 15 s | Fait progresser `included → solidified`, met à jour les statuts |
| `ExpirePaymentRequests` | chaque minute | `pending → expired` à échéance |
| `ReconcileRecent` | toutes les 10 min | Re-scanne les N dernières heures pour rattraper les manqués |
| `GenerateInvoices` | quotidien | Clôture les périodes échues |
| `DunningReminders` | quotidien | Relances J-3, J0, J+3, J+7 (configurables) |
| `ApplySuspensions` | quotidien | Applique la politique d'impayés |
| `DeliverWebhook` | à la demande + retries | Livraison signée, backoff exponentiel |
| `VerifySettlement` | à la soumission + retries | Vérifie un règlement de commission on-chain |

Les jobs financiers utilisent des **verrous** (Redis / `SELECT … FOR UPDATE`) et des **transactions SQL**.

## 9. Environnements

| | test | live |
|---|---|---|
| Clés API | `kssa_test_…` | `kssa_live_…` |
| Blockchain | **Simulateur** (transferts marqués `is_simulated = true`) — Nile testnet en option | TRON Mainnet uniquement |
| Données | séparées par colonne `mode` | |
| Simulateur | activé | **désactivé, non routé** (`KASSA_SIMULATOR_ENABLED=false` forcé si `APP_ENV=production`) |

Si aucun fournisseur n'est configuré en live : l'application affiche « Surveillance blockchain non configurée » et **bloque** la création de demandes live.

## 10. Frontend

- Layouts : `PublicLayout` (nav `deep`), `AuthLayout` (panneau `deep` + formulaire), `MerchantLayout` (`ks-app` : sidebar 240 px), `AdminLayout` (même coquille, encart store `deep`), `PayLayout` (carte centrée 420 px, `shadow-pop`).
- Mobile : sidebar → tiroir (bouton menu dans une barre supérieure) < 1024 px ; tableaux → listes de cartes < 768 px ; drawer de détail → page plein écran.
- Montants : formatage unique `formatUsdt(units: string)` (chaîne → affichage `1 234,56 USDT`), jamais `Number()` sur des unités.
- Aucun secret côté navigateur ; la clé API complète n'est affichée qu'une fois, dans la réponse de création.
