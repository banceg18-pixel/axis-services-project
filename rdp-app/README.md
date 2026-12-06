# RDPFlex

Plateforme de location de serveurs Windows (RDP) à la demande : site public, tunnel de commande, paiement, création automatique des serveurs chez les fournisseurs, espace client et back-office.

- Cahier des charges : [`docs/RDPFLEX_SPEC.md`](docs/RDPFLEX_SPEC.md)
- État des lieux (phase 0) : [`docs/PHASE0_AUDIT.md`](docs/PHASE0_AUDIT.md)
- Design system : [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)
- Textes du site (proposition à valider) : [`docs/COPY_PROPOSAL.md`](docs/COPY_PROPOSAL.md)

## Stack

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 · Framer Motion · PostgreSQL + Prisma 7 · Better Auth (e-mail + mot de passe, 2FA TOTP) · next-intl · React Email · Zod · Vitest · Playwright.

## Pages

| Route | Contenu |
| --- | --- |
| `/` | Site vitrine (offres, 4 étapes, localisations, FAQ) |
| `/commander` | Tunnel de commande : configuration, ville, durée, compte (état conservé dans l'URL) |
| `/commande/[référence]` | Récapitulatif, devis figé 30 min, paiement, suivi du paiement |
| `/paiement-simule/[session]` | Page de paiement simulée (`PAYMENTS_MODE=mock` uniquement), remplacée par Stripe Checkout en mode réel |
| `/connexion`, `/inscription`, `/mot-de-passe-oublie` | Comptes |
| `/espace` | Espace client : mes RDP (compte à rebours), fiche RDP (accès, mot de passe sur confirmation, fichier `.rdp`, redémarrage), renouvellement, commandes et reçus PDF, compte (mot de passe, double authentification), support |
| `/guide` | Guide de connexion public (Windows, macOS, iPhone, iPad, Android, Linux) |
| `/admin` | Back-office (2FA obligatoire) : tableau de bord et alertes, commandes (filtres, export CSV, chronologie complète), RDP, clients, support, abus, e-mails, catalogue, fournisseurs, paramètres, journal d'audit |
| `/signaler-un-abus` | Formulaire public de signalement d'abus |
| `/cgv`, `/utilisation-acceptable`, `/confidentialite`, `/remboursement` | Modèles de textes légaux à faire valider |

## Démarrer en local

Prérequis : Node.js 24 et npm 11. PostgreSQL est fourni par `embedded-postgres` (aucune installation, aucun Docker).

```bash
npm install
cp .env.example .env   # puis renseigner AUTH_SECRET et DATA_ENCRYPTION_KEY (commandes dans le fichier)
npm run db:migrate     # crée la base locale « rdpflex_dev » et applique les migrations
npm run db:seed        # catalogue d'exemple (+ comptes de dev si SEED_DEV_USERS=true)
npm run dev            # http://localhost:3000 (démarre aussi Postgres sur le port 5433)
```

Comptes de développement : créés par le seed quand `APP_ENV=development` et `SEED_DEV_USERS=true` (identifiants dans `prisma/seed.ts`). Au premier accès à `/admin`, la double authentification est demandée : prévoir une application d'authentification.

En développement (`EMAIL_TRANSPORT=console`), les e-mails, avec leurs liens de vérification et de réinitialisation, s'affichent dans le terminal du serveur.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Postgres embarqué + serveur Next.js + worker (tâches de fond) |
| `npm run worker` | Worker seul : livraison des commandes, cycle de vie, surveillance des fournisseurs |
| `npm run build` / `npm start` | Build et serveur de production (arrêter `npm run dev` avant de builder) |
| `npm run typecheck` | Génère les types de routes puis lance `tsc` |
| `npm run lint` | ESLint |
| `npm test` | Tests unitaires (Vitest) : prix, sélection du fournisseur, machine à états, événements de paiement, signature des webhooks, configurateur, tunnel, paramètres, formulaires admin, chiffrement, audit, tokens |
| `npm run test:e2e` | Tests de bout en bout (Playwright, Chrome installé sur le poste), sur une base dédiée `rdpflex_e2e` recréée à chaque lancement (la base de développement n'est jamais touchée) : tunnel de commande en EUR et USD, devis expiré, paiement par carte et en USDC, e-mail non confirmé, reprise du paiement, rejeu de webhook, remboursement et litige, livraison complète, bascule vers le fournisseur suivant, échec total avec remboursement, expiration complète sur horloge simulée (rappels, suspension, suppression), renouvellement d'un RDP suspendu, espace client, back-office (chronologie, export, actions, abus, blocage). Lancer `npm run build` avant (le script démarre aussi le worker) |
| `npm run db:migrate` | Nouvelle migration Prisma (dev) |
| `npm run db:seed` | Catalogue de départ (idempotent) |
| `npm run db:studio` | Prisma Studio |

## Organisation

```
messages/          textes visibles par le client (fr.json ; en.json plus tard)
prisma/            schéma, migrations, seed
src/
  app/             routes : site public, comptes (/connexion…), /espace, /admin, /api/auth, /api/payments/webhook
  components/      ui/ (primitives), sections/ (accueil), admin/, auth/, layout/
  design/          tokens partagés avec les e-mails et les vidéos
  domain/          logique pure et testée : prix, sélection du fournisseur, commandes, paiements, paramètres, formulaires
  emails/          gabarits React Email
  i18n/            configuration next-intl
  lib/             env (validation), auth (Better Auth), db, crypto, e-mail
  server/          lectures et Server Actions (catalogue, session, audit, admin, notifications)
    payments/      prestataires de paiement (simulation, Stripe), webhooks idempotents, remboursements
    infra/         fournisseurs d'infrastructure (simulation, Vultr, Contabo, OVHcloud), journal des appels API
    provisioning/  moteur de livraison (création, configuration, test RDP, bascule, échec)
    lifecycle/     rappels, suspension, suppression, remise en cohérence
  worker/          processus de tâches de fond (pg-boss)
scripts/           Postgres embarqué, cache swc (voir scripts/swc-cache.cjs), préchargement du worker
```

## Modes de fonctionnement

Tout ce qui coûte de l'argent réel est simulé par défaut et s'active par configuration (`src/lib/env.ts`) :

| Variable | Simulation | Réel |
| --- | --- | --- |
| `PAYMENTS_MODE` | `mock` | `stripe` |
| `PROVIDERS_MODE` | `mock` | `live` |
| `EMAIL_TRANSPORT` | `console` | `resend` |

Avec `APP_ENV=production`, l'application refuse de démarrer si l'un de ces modes est encore simulé.

## Paiements

Le paiement passe par une interface unique (`src/server/payments/provider.ts`) avec deux implémentations : la simulation et Stripe Checkout. Les deux produisent les mêmes événements normalisés, traités par le même code (`src/server/payments/events.ts`) :

- chaque événement est enregistré une seule fois (table `stripe_events`) : un webhook rejoué ne s'applique jamais deux fois ;
- la commande ne passe à « payée » que sur un webhook signé, jamais sur le simple retour du client ;
- montant ou devise inattendus : aucune transition, alerte envoyée aux adresses `ADMIN_EMAILS` ;
- litige : paiement marqué « litige », serveur suspendu s'il était actif, alerte admin.

**Tester en simulation** (`PAYMENTS_MODE=mock`) : commander, confirmer l'e-mail (lien affiché dans le terminal), puis « Payer ». La page simulée propose : paiement par carte accepté ou refusé, USDC confirmé ou en échec (commande en USD uniquement), expiration de la page, annulation. Les remboursements se font depuis `/admin/orders`.

## Vidéos

Huit vidéos motion design (Remotion) remplacent les illustrations du site : accueil, « Comment ça marche », « En coulisses », localisations, tarifs, guide de connexion et espace client. Projet séparé dans `apps/videos` (voir son README) ; les fichiers rendus sont dans `public/videos` (MP4 H.264 et affiche, moins de 2 Mo chacun), chargés seulement à l'approche de l'écran, et remplacés par leur affiche si l'utilisateur réduit les animations.

## Back-office

- **Tableau de bord** : RDP actifs, commandes du jour et du mois, chiffre d'affaires et marge brute estimée (en euros, nets des remboursements), échecs de livraison, expirations à 7 jours, soldes fournisseurs, et une liste « À traiter » (worker arrêté, litiges, échecs de livraison, serveurs à supprimer, abus, API ou solde fournisseur, support).
- **Commandes** : filtres (statut, fournisseur, ville, période, client, devise, moyen de paiement), export CSV (séparateur « ; », ouvrable dans Excel) ; la fiche commande réunit la chronologie complète, les tentatives de livraison, les appels aux API, les e-mails, les paiements, les renouvellements et le support, avec les actions : renvoyer les accès, prolonger, suspendre, réactiver, redémarrer, supprimer, rembourser.
- **Clients** : total dépensé, commandes, paiements, litiges, notes internes, blocage (avec suspension des RDP en option).
- **Abus** : signalements du formulaire public et saisis à la main (e-mails abuse@, fournisseurs), rattachés au RDP par l'adresse IP, suspension en un clic.
- **Règles** : toute action sensible demande un motif et une confirmation, et s'inscrit au journal d'audit. Le rôle « support » voit les commandes, RDP, clients, support et abus, sans accès au catalogue, aux paramètres ni aux actions sur l'argent et les serveurs.

## Cycle de vie et renouvellement

- Rappels J-7, J-3, J-1 (paramétrables), un seul envoyé si plusieurs tombent en même temps ; suspension à l'échéance (serveur éteint, données conservées) ; suppression chez le fournisseur à la fin du délai de grâce.
- Renouvellement depuis l'espace client : même serveur, même adresse IP ; prix calculé sur le plan réellement livré ; la durée s'ajoute à la date de fin (ou à aujourd'hui si le serveur est suspendu, qui est alors réactivé). Paiement par la même page de paiement, confirmé par webhook ; un remboursement de renouvellement ne rembourse jamais la commande.
- Horloge simulée (hors production) : `/admin/simulation` pour avancer le temps et lancer le cycle de vie ; les tests de bout en bout utilisent un point d'entrée signé `/api/dev/lifecycle`, refusé en production.

## Livraison des RDP

Deux processus issus du même code : `web` (site, API, webhooks) et `worker` (`src/worker/index.ts`). Le worker utilise une file d'attente persistante (pg-boss, schéma `pgboss` de la même base) :

- toutes les 3 secondes, il prend les commandes payées et les fait avancer, une étape par tâche : choix du fournisseur (module `src/domain/selection.ts`), création, attente de l'adresse IP, configuration de Windows (script de premier démarrage : mot de passe, Bureau à distance, pare-feu, port 25 bloqué, nom de machine), test du port 3389, livraison et e-mail d'accès avec le fichier `.rdp` ;
- en cas d'échec : fournisseur suivant dans la même ville, puis dans le même pays ; si plus rien, remboursement automatique, e-mail au client et alerte admin ;
- une tâche rejouée ne crée jamais un second serveur (une tentative unique par commande, demande de création réservée une seule fois) ;
- chaque appel aux API des fournisseurs est journalisé, secrets masqués, et visible dans la fiche commande de l'admin ;
- chaque minute : rappels J-7, J-3, J-1, suspension à l'échéance, suppression après le délai de grâce ; tous les quarts d'heure : soldes et disponibilité chez les fournisseurs.

**Fournisseurs réels** : adaptateurs Vultr (à l'heure) et Contabo (au mois) prêts, OVHcloud en suivi manuel seulement. Fonctionnement, limites et procédure du premier test réel : [docs/PROVIDERS.md](docs/PROVIDERS.md).

**Tester en simulation** (`PROVIDERS_MODE=mock`) : `/admin/simulation` règle la durée de chaque étape, force la panne ou l'indisponibilité d'un fournisseur, avance l'horloge de la plateforme et lance le cycle de vie à la demande. Cette page n'existe pas en production.

**Passer à Stripe** : renseigner `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET`, déclarer le webhook (liste des événements dans `.env.example`), puis `PAYMENTS_MODE=stripe`. Aucun changement de code. Le paiement en USDC n'est proposé par Stripe qu'aux comptes d'une entité américaine, pour des paiements en USD.

## Note poste Windows

Sur ce poste, le dossier `%LOCALAPPDATA%` hérite d'une permission d'un bac à sable d'application, que le compilateur swc (chargé par next-intl) refuse. `scripts/swc-cache.cjs` place son cache dans `node_modules/.cache/swc` ; il est chargé automatiquement par `next.config.ts`.
