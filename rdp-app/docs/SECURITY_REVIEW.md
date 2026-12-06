# Revue de sécurité — phase 9

Revue faite le 6 octobre 2026 sur le code de la branche `phase-9-production`, en suivant le §12 du cahier des charges. Chaque point renvoie au code qui l'applique ; « testé » signifie couvert par un test automatique.

## Protection des données

| Exigence | Mise en œuvre | État |
| --- | --- | --- |
| Mots de passe des RDP chiffrés | AES-256-GCM, clé `DATA_ENCRYPTION_KEY` (`src/lib/crypto.ts`) | Testé |
| Mots de passe des comptes hachés | bcrypt coût 12 (`src/lib/password.ts`), plafonné à 72 caractères | En place |
| Aucun secret dans les journaux | Masquage des clés, mots de passe, jetons et scripts dans le journal des appels API (`src/domain/mask.ts`, `redactBody` pour les secrets envoyés en clair) ; aucun mot de passe dans les e-mails de journalisation ni dans `email_logs` | Testé (adaptateurs et moteur) |
| Affichage du mot de passe RDP | Seulement après confirmation du mot de passe du compte, 5 essais par 15 min, chaque affichage tracé dans la chronologie | Testé |
| Fichier `.rdp` | Adresse et identifiant, jamais le mot de passe | Testé |

## Web

| Exigence | Mise en œuvre | État |
| --- | --- | --- |
| HTTPS partout | Caddy (certificats automatiques), HSTS 2 ans, `upgrade-insecure-requests` | Configuré (`deploy/Caddyfile`, `next.config.ts`) |
| Content-Security-Policy | Nonce par requête, `strict-dynamic`, aucun script tiers, `frame-ancestors 'none'`, `form-action` limité au site et à Stripe Checkout (`src/proxy.ts`) | Testé (parcours de bout en bout sous CSP) |
| Autres en-têtes | `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, pas d'en-tête `X-Powered-By` | En place |
| CSRF | Server Actions : contrôle d'origine de Next.js ; Better Auth : origines de confiance = URL publique | En place |
| Cookies | Préfixe `rdpflex`, `HttpOnly`, `Secure` en production, `SameSite=Lax` (Better Auth) | En place |
| Redirections | Seuls les chemins internes sont acceptés après connexion (`safeCallbackPath`) | Testé |
| XSS | Rendu React (échappement), aucun `dangerouslySetInnerHTML` ; aperçu des e-mails dans un `iframe` isolé (`sandbox`) | Vérifié |
| Injection SQL | Prisma ; les trois requêtes brutes sont paramétrées (`$queryRaw` en gabarit) | Vérifié |
| Export CSV | Neutralisation des formules (`=`, `+`, `-`, `@`) | Testé |

## Accès

| Exigence | Mise en œuvre | État |
| --- | --- | --- |
| Admin : 2FA obligatoire | `requireStaff` / `assertStaff` : rôle, e-mail confirmé, TOTP activé | Testé |
| Rôle support limité | Groupe de routes protégé `(restricted)` ; actions sur l'argent et les serveurs réservées aux admins | En place |
| Accès aux données d'un client | Toujours filtré par l'utilisateur connecté (commandes par référence + utilisateur, reçus, fichier `.rdp`, actions de l'espace) | Testé |
| Actions sensibles | Motif + confirmation + journal d'audit (remboursement, suspension, suppression, blocage, prolongation) | Testé |
| Outils de test absents en production | Page de paiement simulée, webhook simulé, `/admin/simulation`, `/api/dev/lifecycle` : refusés si `APP_ENV=production` ou hors mode simulé ; démarrage refusé en production avec un mode simulé | Testé (configuration) |

## Limitation de débit

| Point d'entrée | Limite |
| --- | --- |
| Connexion, inscription, mot de passe oublié, 2FA | Better Auth, stockage en base (`src/lib/auth.ts`) |
| Devis du tunnel | 30 / 10 min par compte (`src/server/rate-limit.ts`) |
| Ouverture d'un paiement, renouvellement | 10 / 10 min par compte |
| Affichage du mot de passe RDP | 5 échecs / 15 min |
| Redémarrage d'un RDP | 1 / 5 min |
| Support | 5 / h par compte |
| Signalement d'abus (public) | 5 / h par émetteur, 50 / h au total, champ piège |
| Webhooks | Signature vérifiée avant tout traitement, corps limité à 256 Ko, idempotence par identifiant d'événement |

## Paiement et fournisseurs

- Webhooks signés (Stripe, et la simulation sur le même modèle), rejouables sans effet double : testé.
- Une commande n'est payée que sur webhook, jamais sur le retour du client : testé.
- Litige : RDP suspendu ou livraison bloquée, alerte admin : testé.
- Une tâche rejouée ne crée jamais un second serveur (tentative unique par commande, réservation unique de la création) : testé.
- Clés fournisseurs à restreindre à l'adresse IP du serveur (docs/PROVIDERS.md).

## Abus

Port 25 sortant bloqué par le script de premier démarrage ; politique d'utilisation acceptée à chaque commande ; signalements (formulaire public, saisie admin) rattachés au RDP par l'adresse IP, suspension en un clic ; blocage d'un client ; IP, horodatage et moyen de paiement conservés pour chaque commande.

## Dépendances

`npm audit --omit=dev` : Next.js mis à jour (16.3.8) pour la faille critique de `next/og` (non utilisé ici). Restent 4 alertes « high » dans la chaîne de la CLI Prisma 7 (`@prisma/config` → `deepmerge-ts`, `mysql2`) : la seule correction proposée est de revenir à Prisma 6. Risque accepté : ces paquets ne servent qu'à la CLI de migration, avec une configuration maîtrisée, et `mysql2` n'est pas utilisé (PostgreSQL). À revoir à chaque version de Prisma.

## Reste à faire avant la mise en ligne

- Restreindre l'accès SSH et la base gérée au Droplet (runbook §3).
- Activer Stripe Radar et 3D Secure dans le tableau de bord Stripe.
- Brancher le moniteur de disponibilité sur `/api/health`.
- Faire relire les textes légaux par un juriste.
