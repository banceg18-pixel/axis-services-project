# Kassa — Plan de développement

Chaque lot se termine par : tests exécutés (résultats réels consignés), documentation à jour, démonstration.

| Lot | Contenu | Livrable vérifiable |
|---|---|---|
| **L1 — Socle** | `git init`, Docker Compose (PostgreSQL, Redis, Mailpit), Laravel + Pest, Vite/React/TS strict + Tailwind + Vitest, lint/format, CI locale, `config/kassa.php`, `.env.example` | `docker compose up`, `php artisan test` et `npm test` verts |
| **L2 — Design system** | tokens.css, polices, composants `ks-*` en React, AppShell responsive, page catalogue `/dev/components` | Comparaison visuelle avec la référence (captures) desktop + mobile |
| **L3 — Auth & entreprise** | Fortify, Sanctum SPA, vérification e-mail, reset, 2FA, sessions, rate limiting, entreprise, onboarding (étapes 1-2) | Tests d'accès, d'IDOR, de force brute |
| **L4 — Portefeuilles** | `TronAddress` (Base58Check), CRUD, principale, vérification par signature et micro-transfert | Tests unitaires de validation et de vérification de signature |
| **L5 — Demandes de paiement** | Migrations, machine d'états, `UniqueAmountAllocator`, API dashboard, liste/détail/export CSV, page `/pay/{ref}` | Tests de transitions, d'unicité de montant |
| **L6 — Blockchain** | `TronProvider`, TronGrid, simulateur, ingestion, `TransferVerifier`, `PaymentMatcher`, finalité, expiration, réconciliation, file manuelle | Scénarios : valide, mauvais token, mauvais destinataire, TRX natif, partiel, excédentaire, tardif, doublon, revert, panne fournisseur |
| **L7 — Commissions & facturation** | `fee_rules`, `FeeCalculator`, registre, `GenerateInvoices`, règlements vérifiés, allocations, crédits, relances, suspension | Tests : unicité, changement de taux, partiel, trop-perçu, retard, correction, absence de double facturation |
| **L8 — API & webhooks** | Clés API, scopes, idempotence, rate limit, API v1 publique, webhooks signés + retries, OpenAPI | Tests de signature, rejeu, clé révoquée, idempotence |
| **L9 — Dashboard** | Vue d'ensemble (données réelles, états vides), paiements, commissions, factures, développeurs, notifications, paramètres | Tests composants + E2E |
| **L10 — Administration** | RBAC, commerçants, paiements, rapprochement manuel, finance, configuration, audit, santé | Tests de permissions par rôle |
| **L11 — Site public** | Accueil, fonctionnalités, tarifs (taux depuis config), sécurité, FAQ, docs développeur, pages légales « à valider » | Revue de contenu (aucune donnée inventée) |
| **L12 — Vérification & déploiement** | E2E Playwright des parcours, responsive, accessibilité, guides de déploiement/sauvegarde/dépannage, checklist pré-production | Rapport de tests, liste des points restant à valider |

Ordre conforme au §27 du cahier des charges. Les lots L4–L8 contiennent la logique financière critique et seront couverts en priorité par les tests.
