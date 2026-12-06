# RDPFlex — Runbook d'exploitation

Document de référence pour déployer, surveiller, sauvegarder et dépanner RDPFlex. À tenir à jour à chaque changement d'infrastructure.

## 1. Architecture

```
                 Internet
                    │ 443 (HTTPS automatique)
               ┌────▼────┐
               │  Caddy  │  reverse proxy, certificats Let's Encrypt
               └────┬────┘
                    │ 3000
   ┌────────────────▼───────────────┐      ┌──────────────────────────┐
   │ web (Next.js)                  │      │ worker (même image)      │
   │ site, espace client, admin,    │      │ livraison des commandes, │
   │ API, webhooks de paiement      │      │ cycle de vie (1 min),    │
   └────────────────┬───────────────┘      │ fournisseurs (15 min)    │
                    │                      └────────────┬─────────────┘
                    └──────────────┬────────────────────┘
                          ┌────────▼────────┐
                          │ PostgreSQL géré │  données + file d'attente (schéma pgboss)
                          └─────────────────┘
Services externes : Stripe (paiement), Resend (e-mails), Vultr / Contabo (serveurs).
```

- Le **web** ne parle jamais à la file d'attente : il écrit en base (commande payée) ; le **worker** relève les commandes toutes les 3 s. Un webhook ne peut donc pas se perdre entre la base et la file.
- Le worker écrit un battement de cœur toutes les 30 s (`system_status.worker.heartbeat`), visible dans le tableau de bord admin et sur `/api/health`.
- Modes (`.env`) : `PAYMENTS_MODE` (mock | stripe), `PROVIDERS_MODE` (mock | live), `EMAIL_TRANSPORT` (console | resend). Avec `APP_ENV=production`, l'application refuse de démarrer si l'un d'eux est simulé, ou si la limitation de débit est coupée.

## 2. Configuration

Toutes les variables sont décrites dans `.env.example` et validées au démarrage (`src/lib/env.ts`). En production, elles vivent dans `deploy/.env.production` sur le serveur (droits 600, jamais dans git).

**Secrets critiques — à sauvegarder hors du serveur (gestionnaire de mots de passe) :**

| Variable | Si elle est perdue |
| --- | --- |
| `DATA_ENCRYPTION_KEY` | Les mots de passe des RDP en base deviennent illisibles (les serveurs continuent de tourner, mais l'espace client ne peut plus afficher les mots de passe ni renvoyer les accès) |
| `AUTH_SECRET` | Toutes les sessions sont déconnectées et la double authentification des admins doit être refaite (les secrets TOTP sont chiffrés avec cette clé) |
| Clés Stripe, fournisseurs, Resend | Récupérables depuis les consoles des services ; à révoquer et recréer en cas de fuite |

## 3. Déploiement

### Première installation (Droplet DigitalOcean, 2 vCPU / 4 Go, région européenne)

1. Créer le cluster PostgreSQL géré (1 Go), récupérer l'URL de connexion (`sslmode=require`) et restreindre l'accès au Droplet.
2. Sur le Droplet (Ubuntu LTS) : installer Docker et le plugin Compose, ouvrir uniquement les ports 22, 80 et 443 (`ufw`), désactiver la connexion SSH par mot de passe.
3. Chez Hostinger : enregistrements A `rdpflex.com` et `www` vers l'IP du Droplet ; enregistrements DNS de Resend (SPF, DKIM, DMARC) sur `notify.rdpflex.com`.
4. Copier le dépôt (ou seulement le dossier `deploy/`) et créer `deploy/.env.production` à partir de `.env.example`.
5. Construire l'image : `docker build -t rdpflex:latest --build-arg NEXT_PUBLIC_APP_URL=https://rdpflex.com .` (ou la récupérer d'un registre).
6. Démarrer : `DOMAIN=rdpflex.com docker compose -f deploy/docker-compose.yml up -d`. Le service `migrate` applique les migrations, puis `web` et `worker` démarrent ; Caddy obtient le certificat.
7. Premier compte admin : créer le compte avec une adresse listée dans `ADMIN_EMAILS`, confirmer l'e-mail, activer la double authentification.
8. Configurer la surveillance (§5) et vérifier les sauvegardes (§6).

### Mise à jour

1. La CI (`.github/workflows/ci.yml`) doit être verte : lint, types, tests unitaires, build, tests de bout en bout, image Docker.
2. Construire et étiqueter l'image (`rdpflex:<commit>`), la pousser sur le registre.
3. Sur le serveur : `RDPFLEX_IMAGE=rdpflex:<commit> docker compose -f deploy/docker-compose.yml up -d`. Les migrations passent d'abord ; les livraisons en cours reprennent là où elles en étaient (chaque étape est rejouable sans créer de second serveur).
4. Vérifier `/api/health`, le tableau de bord admin (worker vu il y a moins d'une minute) et un parcours de commande en lecture.

### Retour arrière

Relancer avec l'image précédente (`RDPFLEX_IMAGE=rdpflex:<commit précédent>`). Les migrations Prisma ne sont pas réversibles automatiquement : une migration qui supprime ou renomme des colonnes se déploie en deux temps (ajout, bascule du code, suppression au déploiement suivant).

## 4. Base de données

- Migrations : `prisma/migrations`, appliquées par `npx prisma migrate deploy` (service `migrate`). En développement, une nouvelle migration se génère avec `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` (vérifier qu'elle ne touche pas le schéma `pgboss`).
- La file d'attente du worker vit dans le schéma `pgboss` de la même base ; pg-boss crée et met à jour ses tables lui-même.
- Purges : les tâches terminées sont supprimées par pg-boss après 7 jours ; journaux d'appels API, e-mails et chronologie sont conservés (volumétrie faible ; prévoir une purge au-delà de 2 ans si nécessaire).

## 5. Surveillance

| Quoi | Comment | Alerte |
| --- | --- | --- |
| Site et worker | `GET /api/health` → 200 `{"status":"ok"}` si la base répond et que le worker a battu dans les 2 dernières minutes, sinon 503 | Moniteur externe (UptimeRobot, Better Stack…) toutes les minutes, alerte e-mail au bout de 2 échecs |
| Erreurs serveur | `src/instrumentation.ts` : une ligne JSON par erreur (`docker compose logs web`) et un e-mail aux `ADMIN_EMAILS`, au plus un toutes les 10 minutes par erreur | Automatique |
| Activité | Back-office → Tableau de bord, liste « À traiter » : worker arrêté, litiges, échecs de livraison, serveurs à supprimer, abus, API ou solde fournisseur, support | Les plus importantes partent aussi par e-mail (échec de livraison, solde bas, litige, abus, serveur à supprimer à la main) |
| Soldes fournisseurs | Vérifiés tous les quarts d'heure ; seuil dans Paramètres | E-mail au plus une fois par jour et par fournisseur |

Pour brancher Sentry plus tard : remplacer le corps de `onRequestError` (`src/instrumentation.ts`) par l'envoi Sentry et ajouter le SDK au client.

## 6. Sauvegardes et restauration

**En production** : sauvegardes automatiques quotidiennes de PostgreSQL géré avec restauration à un instant donné sur 7 jours (DigitalOcean). En complément, un `pg_dump` hebdomadaire chiffré vers Spaces est recommandé (garde une copie hors du fournisseur de base).

**Restaurer après un incident :**

1. Mettre le site en maintenance (Back-office → Paramètres → Mode maintenance) et arrêter le worker : `docker compose stop worker`.
2. Dans DigitalOcean : « Restore from backup » vers un **nouveau** cluster, à l'instant voulu.
3. Remplacer `DATABASE_URL` dans `deploy/.env.production` par celui du nouveau cluster, puis `docker compose up -d` (les migrations éventuellement manquantes s'appliquent).
4. Vérifier : `/api/health`, nombre de commandes et de RDP actifs dans le tableau de bord, un mot de passe RDP affiché depuis l'espace client (preuve que `DATA_ENCRYPTION_KEY` est la bonne).
5. Rapprocher avec les fournisseurs : un serveur créé après l'instant restauré n'existe plus en base ; le chercher dans les consoles (étiquette = identifiant du serveur RDPFlex) et le supprimer ou le rattacher à la main. Rapprocher aussi les paiements avec le tableau de bord Stripe (les webhooks manqués peuvent être renvoyés depuis Stripe).
6. Retirer le mode maintenance.

**Exercice testé** : `node scripts/backup-restore-test.mjs` fait une sauvegarde logique de chaque table, recrée une base vierge à partir des migrations, restaure les données et compare le nombre de lignes de chaque table. Dernier passage le 6 octobre 2026 sur la base de développement : 27 tables, toutes identiques. À refaire avant la mise en ligne sur une copie de production (avec `pg_dump` / `pg_restore`).

## 7. Incidents courants

| Symptôme | Diagnostic | Action |
| --- | --- | --- |
| « Worker arrêté » (tableau de bord), `/api/health` en 503 | `docker compose ps`, `docker compose logs worker --tail 200` | `docker compose restart worker` ; les commandes en cours reprennent seules |
| Livraisons en échec | Fiche commande : tentatives, appels API (réponse du fournisseur) | Fournisseur en panne : le désactiver (Back-office → Fournisseurs), le suivant prend le relais ; vérifier que le remboursement automatique est parti |
| « Serveur à supprimer à la main » | E-mail ou liste « À traiter » : identifiant chez le fournisseur | Supprimer depuis la console du fournisseur pour arrêter la facturation ; le cycle de vie retente aussi toutes les minutes |
| Solde fournisseur bas | Back-office → Fournisseurs | Recharger le compte ; sinon le désactiver pour éviter des échecs de livraison |
| Paiement payé mais commande restée « en attente » | Back-office → fiche commande, tableau de bord Stripe → webhooks | Renvoyer l'événement depuis Stripe (il est appliqué une seule fois, même rejoué) ; vérifier `STRIPE_WEBHOOK_SECRET` |
| Litige (chargeback) | E-mail « Litige ouvert », fiche commande | Le RDP est suspendu ou la livraison bloquée automatiquement ; répondre dans Stripe avec les preuves (IP du client, horodatage, conditions acceptées, journaux de connexion) |
| Signalement d'abus | E-mail, Back-office → Abus | Suspendre en un clic, prévenir le fournisseur si c'est lui qui a signalé ; bloquer le client si besoin |
| E-mails non reçus | Back-office → E-mails (statut, erreur) | Vérifier le domaine dans Resend (SPF, DKIM, DMARC) ; renvoyer les accès depuis la fiche commande |
| Fuite de secret | — | Révoquer la clé chez le service concerné, la remplacer dans `.env.production`, redémarrer ; pour `AUTH_SECRET` et `DATA_ENCRYPTION_KEY`, voir §2 (impact) |

## 8. Rotation des secrets

- **Clés de services** (Stripe, fournisseurs, Resend) : créer la nouvelle clé, la mettre dans `.env.production`, `docker compose up -d`, révoquer l'ancienne.
- **`AUTH_SECRET`** : déconnecte tout le monde et oblige les admins à refaire leur double authentification. À réserver à une fuite avérée.
- **`DATA_ENCRYPTION_KEY`** : la rotation demande de rechiffrer les mots de passe stockés (script à écrire le moment venu : lire avec l'ancienne clé, réécrire avec la nouvelle, dans une transaction). Ne jamais changer la clé sans ce script.

## 9. Liste de mise en ligne

- [ ] Société titulaire du compte Stripe choisie ; compte vérifié ; clés de production et webhook (6 événements, voir `.env.example`) ; Radar et 3D Secure actifs.
- [ ] USDC : seulement si l'entité est américaine (sinon masquer la mention USDC du site).
- [ ] Comptes Vultr et Contabo, clés API restreintes à l'IP du serveur ; premier test réel réussi (docs/PROVIDERS.md, après accord écrit des fournisseurs sur la revente).
- [ ] Catalogue réel : coûts des plans saisis (plus aucun plan « exemple »), taux de change, paramètres de prix et de cycle de vie validés.
- [ ] Resend : domaine `notify.rdpflex.com` vérifié (SPF, DKIM, DMARC) ; e-mails de test reçus (pas en indésirables).
- [ ] Textes légaux validés par un juriste ; vendeur des reçus renseigné (Paramètres → Reçus de paiement).
- [ ] `APP_ENV=production`, `PAYMENTS_MODE=stripe`, `PROVIDERS_MODE=live`, `EMAIL_TRANSPORT=resend`, `AUTH_RATE_LIMIT=on`, `ADMIN_EMAILS` renseigné.
- [ ] Admins avec double authentification ; compte de test supprimé.
- [ ] Sauvegardes actives et exercice de restauration refait ; moniteur `/api/health` en place.
- [ ] Commande réelle de bout en bout (1 jour), connexion RDP, renouvellement, remboursement.

## Performance après mise en ligne

Lancer PageSpeed Insights (mobile) sur l'accueil et `/guide`. Objectif : 90 ou plus en performance et en accessibilité. En local, `node scripts/lighthouse.mjs / /guide --calibrate` donne une estimation (le CPU est recalibré quand le poste est plus lent que la référence de Lighthouse).
