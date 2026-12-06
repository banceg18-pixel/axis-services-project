# Kassa — Sécurité

> Statut : brouillon phase 1. Ce document décrit des mesures **prévues** ; chacune sera marquée « implémentée / testée » au fil des phases. Aucune n'est à présenter publiquement comme en place avant d'être vérifiée.

## 1. Principes

1. **Non custodial** : Kassa ne demande, ne reçoit, ne stocke jamais de clé privée, phrase de récupération, mot de passe de portefeuille ou secret de signature. Aucune fonction de transfert de fonds commerçant n'existe dans le code.
2. **Backend source de vérité** : statuts, montants, commissions décidés uniquement côté serveur, après vérification blockchain indépendante.
3. **Moindre privilège** : chaque utilisateur, clé API et rôle admin n'accède qu'à ce qui lui est nécessaire.
4. **Traçabilité** : toute action financière ou administrative sensible est auditée, avec motif.
5. **Séparation test / live** : clés, données, fournisseurs et simulateur séparés.

## 2. Modèle de menaces (principales)

| Menace | Contre-mesure |
|---|---|
| Accès inter-comptes (IDOR) | ULID non séquentiels, Policies Laravel systématiques, scoping par `business_id` dans les requêtes, tests dédiés « accès à la ressource d'un autre commerçant » sur chaque endpoint |
| Faux paiement via webhook falsifié | Signature fournisseur vérifiée **et** revérification on-chain systématique |
| Faux token (contrat imitant USDT) | Contrat comparé à la configuration serveur, jamais à une donnée client |
| Double comptabilisation / rejeu | Contraintes uniques (`tx_hash, log_index`), (`payment_request_id` fee), (`fee_ledger_entry_id` invoice_item), (`submitted_tx_hash`) ; transactions SQL ; idempotence |
| Substitution d'adresse de réception (compromission compte commerçant) | Changement d'adresse principale : ré-authentification + 2FA, vérification de contrôle obligatoire, notification e-mail, délai de sécurité de 24 h **[À VALIDER]** avant usage en live, audit |
| Modification de l'adresse de commissions Kassa | Super-admin uniquement, 2FA, double confirmation, audit, alerte à tous les super-admins |
| Vol de clé API | Hash seulement, affichage unique, préfixe identifiable (détection de fuite), révocation immédiate, rotation, scopes, journal d'utilisation, rate limiting |
| Force brute / bourrage d'identifiants | Rate limiting par IP + compte (login, 2FA, reset), verrouillage progressif, messages génériques |
| XSS | React (échappement par défaut), pas de `dangerouslySetInnerHTML`, CSP stricte, métadonnées commerçant traitées comme texte |
| CSRF | Cookie Sanctum + jeton XSRF ; API clé = pas de cookie |
| SSRF via URL de webhook | HTTPS obligatoire en live, résolution DNS et blocage des IP privées/locales/metadata, pas de redirections suivies, timeout 10 s |
| Hameçonnage via page de paiement | Domaine Kassa unique, nom du commerçant affiché tel que vérifié, pas de HTML commerçant |
| Injection SQL | Eloquent / requêtes paramétrées uniquement |
| Fuite de secrets dans les logs | Processeur de logs masquant `authorization`, `password`, `secret`, `token`, `signature` ; corps de réponses webhook tronqués |
| Action admin abusive | RBAC, 2FA obligatoire, motif obligatoire, audit append-only, séparation des rôles (finance ≠ opérations) |

## 3. Authentification

- Mots de passe : bcrypt/argon2id (défaut Laravel), ≥ 12 caractères, vérification contre une liste de mots de passe compromis (`Password::uncompromised()` — **[À VALIDER]** : envoie un préfixe de hash à l'API HIBP).
- Vérification d'e-mail obligatoire avant toute opération live.
- 2FA TOTP (Fortify) + 10 codes de secours hachés ; obligatoire pour le staff ; imposable aux commerçants par politique admin.
- Sessions : cookie `HttpOnly`, `Secure`, `SameSite=Lax`, régénération à la connexion, expiration d'inactivité 2 h **[CONFIG]**, liste des sessions actives et déconnexion à distance.
- Ré-authentification (mot de passe + 2FA) pour : changement d'adresse principale, création de clé API live, modification de webhook, changement d'e-mail.

## 4. API

- Clés : `kssa_{mode}_{prefix8}_{secret32}` ; stockage `sha256(secret)` + comparaison à temps constant ; affichage unique.
- Rate limiting : 100 req/min par clé, 20 créations de demande/min **[CONFIG]** ; en-têtes `RateLimit-*` ; `429` avec `Retry-After`.
- Idempotence obligatoire sur `POST /payment-requests` (header `Idempotency-Key`, 24 h) ; même clé + corps différent → `409 idempotency_conflict`.
- Validation stricte (FormRequest) ; métadonnées limitées en taille ; refus des champs inconnus sensibles.
- CORS : l'API d'intégration est **serveur-à-serveur** (pas de CORS) ; le dashboard n'autorise que l'origine du frontend.

## 5. Webhooks sortants

- En-têtes : `Kassa-Event-Id`, `Kassa-Timestamp`, `Kassa-Signature: v1=<hex HMAC-SHA256(secret, "{timestamp}.{body}")>`.
- Le destinataire doit vérifier la signature et refuser un horodatage de plus de 5 minutes (anti-rejeu), puis dédupliquer sur `Kassa-Event-Id`.
- Secret par endpoint (`whsec_…`), chiffré au repos (`encrypted` cast Laravel), rotation avec période de recouvrement (deux signatures).
- Retries : 1 min, 5 min, 30 min, 2 h, 6 h, 12 h, 24 h ; désactivation après 3 jours d'échecs consécutifs avec notification au commerçant.

## 6. Données

- Chiffrement en transit (HTTPS/TLS, HSTS) ; au repos : secrets applicatifs chiffrés (`APP_KEY`), disque/BDD chiffrés côté hébergeur.
- Minimisation : pas de donnée personnelle du client final requise (e-mail facultatif) ; adresses blockchain = données publiques mais rattachées à des commerçants → traitées comme données personnelles potentielles (RGPD **[À VALIDER juridiquement]**).
- La page publique `/pay/{ref}` n'expose que : nom commercial, description, montant, adresse de réception, statut, expiration.
- Rétention : paramétrable ; données financières conservées selon les obligations comptables (durée **[À VALIDER juridiquement]**).

## 7. En-têtes HTTP

`Content-Security-Policy` (default-src 'self' ; pas d'inline script ; polices auto-hébergées), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictive, `frame-ancestors 'none'` (sauf intégration iframe future explicite).

## 8. Secrets et configuration

- Tous les secrets via variables d'environnement / gestionnaire de secrets ; `.env.example` sans valeur réelle.
- Aucun secret, adresse de réception Kassa, clé fournisseur ou contrat n'est codé en dur hors de `config/kassa.php` (qui lit l'environnement / `platform_settings`).
- Analyse des dépendances : `composer audit`, `npm audit` en CI.

## 9. Exploitation

- Logs JSON structurés avec `request_id`, sans secrets.
- `/health` (BDD, Redis, file, fournisseur TRON, retard de solidification).
- Sauvegardes PostgreSQL quotidiennes chiffrées + PITR si l'hébergeur le permet ; test de restauration documenté.
- Création du premier super-admin via commande artisan interactive (`php artisan kassa:create-admin`), jamais via seed en production.
- Base de production : rôle applicatif sans droit `UPDATE/DELETE` sur `audit_logs` et `fee_ledger_entries`.

## 10. Hors périmètre du MVP (à traiter avant lancement commercial)
KYC/KYB, filtrage sanctions/adresses à risque (analyse on-chain type Chainalysis/TRM), restrictions géographiques, test d'intrusion externe, revue juridique du statut réglementaire (prestataire de services sur actifs numériques ou non selon les juridictions).
