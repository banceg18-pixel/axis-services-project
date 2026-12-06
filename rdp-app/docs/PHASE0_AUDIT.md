# Phase 0 — État des lieux

> Relevé du 6 octobre 2026. Aucune ligne de code n'a été modifiée pour produire ce document. Seul le cache généré `.next/dev/types` a été supprimé : il était corrompu et empêchait le build.
> Documents liés : `docs/RDPFLEX_SPEC.md` (cahier des charges), `docs/DESIGN_SYSTEM.md` (design system).

## 1. En bref

- **Le site est déjà en Next.js 16 (App Router) + TypeScript strict.** Aucune migration de framework n'est nécessaire : on garde la stack et on la complète.
- **Le dépôt contient plus qu'un site vitrine.** Un premier prototype des phases 1 à 4 a été écrit le 4 octobre : base PostgreSQL via Prisma, comptes, configurateur, commande, Stripe Checkout, livraison simulée, e-mails, document d'accès. Son modèle métier ne correspond pas au cahier des charges : périodes mensuel/trimestriel/annuel au lieu de 1/7/30/90 jours, un seul fournisseur fictif, prix par addition d'options, statuts différents. **Je propose de garder l'outillage et les composants, et de réécrire le domaine** (schéma, prix, commande, provisioning).
- **Mesures de départ :** `tsc` et `eslint` passent sans erreur, le build de production passe. Lighthouse mobile sur l'accueil : **performance 50**, accessibilité 96, bonnes pratiques 96, SEO 100. L'objectif du cahier des charges est 90 en performance.
- **Points bloquants avant de modifier quoi que ce soit :**
  - le dossier n'est pas un dépôt git ;
  - il n'y a ni tests, ni configuration de déploiement ;
  - le prototype contient plusieurs failles de sécurité (§4) ;
  - plusieurs textes du site affirment des choses fausses dans le nouveau modèle (« Hébergé en France », « 15 minutes »).

## 2. Ce qui existe

### 2.1 Stack et outillage

| Brique | En place | Version |
| --- | --- | --- |
| Framework | Next.js App Router, Turbopack, `proxy.ts` (ex-middleware) | 16.3.5 |
| UI | React, Tailwind CSS v4, Framer Motion | 19.3 / 4.3 / 13.4 |
| Langage | TypeScript `strict` | 5.9 |
| Base de données | PostgreSQL via Prisma 7 (adaptateur `pg`). En local, `embedded-postgres` sur le port 5433, sans Docker | Prisma 7.10 |
| Authentification | Auth.js v5 **bêta** (`next-auth@5.0.0-beta.32`), identifiants e-mail + mot de passe, session JWT, rôles `CLIENT`/`ADMIN` | — |
| Validation | Zod 4, utilisé mais **absent de `package.json`** (présent seulement comme dépendance indirecte) | 4.6.5 |
| Paiement | SDK Stripe, Checkout en paiement unique | 23.0 |
| E-mails | SDK Resend ; affichage dans la console si aucune clé n'est fournie | 6.32 |
| Chiffrement | AES-256-GCM pour le mot de passe RDP (`src/lib/crypto.ts`) | — |
| Mots de passe des comptes | bcryptjs, coût 12 | — |
| Tests | **aucun** (ni Vitest ni Playwright dans le projet ; les navigateurs Playwright sont en revanche installés sur le poste) | — |
| Git | **le dossier n'est pas un dépôt git** | — |
| Déploiement | **aucun** : ni Dockerfile, ni CI, ni configuration d'hébergement | — |
| Poste de travail | Node 24.19, npm 11.17, Chrome. Ni Docker, ni `gh` | — |

### 2.2 Organisation du code

```
src/
  app/            accueil, /configurer, /commande/[id], /acces/[token], /connexion, /inscription,
                  /espace (provisoire), /admin (provisoire), /api/auth, /api/stripe/webhook, 404
  components/     layout/, sections/ (accueil), features/ (cartes bento), ui/ (primitives),
                  order/ (configurateur, bouton payer), access/ (document d'accès), auth/, icons/
  data/           textes du site (fr), séparés des composants
  lib/            db, auth, crypto, pricing (périodes), provisioning (simulé), stripe, email(+templates), motion, format
  server/         Server Actions et lectures : auth, catalog, orders, checkout, fulfillment, access
prisma/           schema.prisma, une migration « init », seed.ts
scripts/          démarrage de Postgres embarqué, dev, with-db
public/           polices auto-hébergées, vecteurs et masques
```

Le code est propre et commenté, et les textes sont déjà séparés du rendu (`src/data/`). C'est une bonne base pour l'i18n.

### 2.3 Données (schéma du prototype)

`User`, `Account`, `Session`, `VerificationToken` (Auth.js) · `Provider` (un seul, « simulated ») · `Location` (pays/ville rattachés à un fournisseur) · `Offer` (prix mensuel/trimestriel/annuel fixes) · `ConfigOption` (options CPU/RAM/stockage/OS à prix additif) · `Order` + `OrderItem` · `Rdp` · `Renewal` · `AccessDocument` · `Notification` · `SupportTicket`.

Il manque, par rapport au cahier des charges : `provider_plans`, `durations`, `price_overrides`, `fx_rates`, `quotes`, `payments`, `stripe_events`, `server_events`, `email_logs`, `abuse_reports`, `audit_logs`, `settings`. Les montants sont en centimes et en EUR uniquement.

### 2.4 État fonctionnel par brique

| Brique du cahier des charges | État actuel | Décision proposée |
| --- | --- | --- |
| Site public | Complet et soigné : hero, bandeau, fonctionnalités, points clés, 3 étapes, avantages, tarifs lus en base, FAQ, bandeau final, pied de page, 404 | **Garder**, ajuster les sections et les textes (§3) |
| Configurateur | Une seule page : offre ou sur mesure, localisation, période. Prix recalculé côté serveur | **Réécrire** en formulaire progressif à 7 étapes, sur les plans fournisseurs |
| Commande / devis | Commande `PENDING` créée directement, sans devis figé ni durée de validité | **Réécrire** (devis de 30 min, machine à états) |
| Paiement | Checkout Session en EUR ; webhook limité à `checkout.session.completed` | **Réécrire** derrière une interface `PaymentProvider` |
| Provisioning | Générateur d'identifiants fictifs appelé **dans la requête du webhook** | **Réécrire** : `InfraProvider`, `MockProvider`, pg-boss, worker |
| E-mails | 3 gabarits HTML en ligne (confirmation, RDP prêt, rappel) | **Remplacer** par React Email ; les textes resservent |
| Espace client | Page d'accueil provisoire | **À construire** |
| Back-office | Page provisoire | **À construire** |
| Pages légales | Aucune | **À créer** (modèles à faire valider par un juriste) |
| Vidéos | Aucune ; les emplacements sont des illustrations abstraites en code | **Phase 8** |
| Tests / CI / déploiement | Aucun | **Phase 1** |

### 2.5 Mesures de départ

| Contrôle | Résultat |
| --- | --- |
| `npm run typecheck` | ✅ 0 erreur |
| `npm run lint` | ✅ 0 erreur |
| `npm run build` | ✅. Il échoue si le serveur de dev tourne en même temps, car `tsconfig.json` inclut `.next/dev/types` que le dev réécrit en continu (§4, point 10) |
| Lighthouse mobile, accueil, build de production en local | Performance **50** · Accessibilité **96** · Bonnes pratiques **96** · SEO **100** |
| Détail performance | FCP 2,7 s · LCP 4,3 s (le titre H1 animé lettre par lettre) · TBT 1 160 ms · CLS 0 · réponse serveur 1,07 s (page `force-dynamic` qui interroge la base à chaque visite) · 8,9 s de travail du thread principal (animations Framer Motion, canvas de la carte « Performances », défilants) · 367 Kio d'image PNG en ligne |
| Détail accessibilité | 4 `aria-label` sur des éléments sans rôle. Hors Lighthouse : contraste de `ink-50` ≈ 3,3:1 et du texte des badges ≈ 3,2:1, sous le minimum de 4,5:1 ; `prefers-reduced-motion` ignoré par la plupart des animations Framer Motion (détails dans `DESIGN_SYSTEM.md` §8) |

Passer de 50 à 90 en performance demandera de mettre l'accueil en cache (ISR) au lieu de `force-dynamic`, de différer les animations hors écran, d'alléger le JavaScript des cartes bento et de faire charger les vidéos à la demande. C'est faisable, mais cela touche la hero : à traiter en phase 2 puis à vérifier en phase 8 avec les vidéos.

## 3. Écarts avec le cahier des charges

**Site public (§3 du cahier des charges)**

| Attendu | Constat |
| --- | --- |
| 3 offres avec « Choisir » + accès « Configurer mon RDP » | Les 3 offres existent, mais en Essentiel 2/4/60, Performance 4/8/120 et Intensif 8/16/240 au lieu de Basique 4/8/75, Recommandé 6/12/100 et Premium 8/24/200. Le bouton dit « Choisir cette offre ». Il n'y a pas de lien « Configurer mon RDP » dans la section |
| « Comment ça marche » en 4 étapes | 3 étapes (« Trois étapes, quinze minutes ») |
| Localisations lues en base, avec la ville réelle | Pas de section. Les localisations du prototype sont en base, mais présentées par pays |
| FAQ (délai, durées, renouvellement, paiement, systèmes, remboursement) | 8 questions, dont plusieurs fausses dans le nouveau modèle : « En France… vos données ne quittent pas le territoire », « par carte bancaire uniquement, en euros », « changer de configuration en cours de location ». Pas de question sur le remboursement ni sur les durées |
| Pages légales | Aucune ; pas de liens dans le pied de page |
| Lighthouse ≥ 90 | Performance 50 |

**Textes à revoir partout** (hero, bandeau, fonctionnalités, FAQ, métadonnées, e-mails) : « Hébergé en France » et « Serveurs RDP hébergés en France », « Mise en service en 15 minutes », « Paiement par carte bancaire » seul. Avec des fournisseurs dans plusieurs pays et le paiement en USDC, ces promesses deviennent inexactes. Je proposerai des formulations en phase 2, à valider par Chris (« localisation au choix », « prêt en quelques minutes »…).

**Parcours et logique (§4 à §9)** : rien n'est réutilisable tel quel en dehors de briques techniques (chiffrement, Server Actions, coquille d'authentification, composants). Le détail est dans le tableau §2.4.

## 4. Problèmes relevés dans le prototype

Classés par gravité. Ceux marqués 🔴 doivent être neutralisés dès la phase 1, même si le code concerné sera réécrit plus tard, car ils rendraient dangereux tout déploiement de test accessible publiquement.

| # | Gravité | Problème | Où |
| --- | --- | --- | --- |
| 1 | 🔴 | **Serveur gratuit si Stripe n'est pas configuré** : sans `STRIPE_SECRET_KEY`, le bouton « Payer » considère la commande payée et livre le RDP. Une variable oubliée en production revient à distribuer des serveurs gratuitement. Le mode simulé doit être explicite (`PAYMENTS_MODE=mock`) et refusé en production | `src/server/checkout.ts:31` |
| 2 | 🔴 | **Webhook non idempotent et bloquant** : pas de vérification de `payment_status`, pas de table `stripe_events`, livraison exécutée pendant la requête HTTP. Si le webhook n'est pas configuré, il répond 200 sans rien faire | `src/app/api/stripe/webhook/route.ts` |
| 3 | 🔴 | **Lien d'accès public** : `/acces/[token]` affiche le mot de passe en clair à quiconque possède le lien, sans connexion ni expiration. Le lien part par e-mail | `src/app/acces/[token]/page.tsx`, `src/server/access.ts` |
| 4 | 🔴 | **Comptes de démo créés par le seed** (`admin@rdpflex.com` / mot de passe trivial), sans garde sur l'environnement : un seed lancé en production crée un admin connu | `prisma/seed.ts` |
| 5 | 🟠 | Aucune limitation de débit sur la connexion et l'inscription ; pas de vérification d'e-mail ; l'inscription révèle si une adresse a déjà un compte | `src/server/auth.ts` |
| 6 | 🟠 | Aucun en-tête de sécurité (CSP, HSTS, `X-Frame-Options`…) | `next.config.ts` |
| 7 | 🟠 | Prix mal affichés : `formatEuro(1990)` donne « 19,9 € » au lieu de « 19,90 € » (`minimumFractionDigits: 0`) | `src/lib/pricing.ts:40` |
| 8 | 🟡 | Le PrismaAdapter d'Auth.js est branché alors que la session est en JWT : les tables `Session`/`Account` ne servent pas | `src/lib/auth.ts` |
| 9 | 🟡 | `zod` utilisé mais non déclaré dans `package.json` | — |
| 10 | 🟡 | `tsconfig.json` inclut `.next/dev/types` : le build échoue si le serveur de dev tourne (constaté) | `tsconfig.json` |
| 11 | 🟡 | Accueil en `force-dynamic` : une requête en base à chaque visite (réponse serveur 1 s en local) | `src/app/page.tsx` |
| 12 | 🟡 | `README.md` décrit encore « Fluxframe — reproduction » | `README.md` |
| 13 | ⚖️ | **Droits sur le modèle graphique** : le `README.md` indique que le site reproduit fidèlement le modèle Framer « Fluxframe » (mise en page, vecteurs, icônes). Avant la mise en ligne commerciale, il faut vérifier que la licence de ce modèle autorise une reproduction en code hors de Framer. Les polices sont sous licences libres (Geist et Inter en OFL, Satoshi sous licence Fontshare), à confirmer au même moment | — |

## 5. Stack proposée

Le site est en Next.js : on le garde (règle du §11 du cahier des charges). La stack par défaut du cahier des charges convient. Voici ce qui change ou s'ajoute par rapport à l'existant :

| Brique | Proposition | État actuel → action |
| --- | --- | --- |
| Application web | Next.js 16 App Router + TypeScript strict | En place → garder |
| Base de données | PostgreSQL + Prisma 7 ; Postgres embarqué en local, PostgreSQL managé DigitalOcean en production | En place → nouveau schéma (§6) |
| File d'attente | **pg-boss** sur la même base | À ajouter |
| Processus | `web` (Next.js `output: "standalone"`) et `worker` (`src/worker/index.ts`, même code, lancé avec `tsx`) | À créer |
| Authentification | **Better Auth** (recommandé) : e-mail + mot de passe, vérification d'e-mail, mot de passe oublié, 2FA TOTP, limitation de débit et rôles fournis, adaptateur Prisma. Mots de passe hachés en bcrypt ou argon2 comme l'exige le cahier des charges (fonction de hachage configurable). Alternative : garder Auth.js v5, encore en bêta, et écrire nous-mêmes 2FA, vérification d'e-mail, réinitialisation et limitation de débit | Auth.js bêta → **décision de Chris** (question Q3) |
| Validation | Zod 4, déclaré explicitement | Dépendance indirecte → déclarer |
| Paiement | Stripe Checkout derrière une interface `PaymentProvider` ; mode `mock` explicite pour le dev | À réécrire |
| E-mails | Resend + React Email (en attente de la question 5 du cahier des charges) ; affichage console en dev | SDK présent → ajouter React Email |
| i18n | **next-intl** : messages en français au départ, structure prête pour l'anglais (préfixe `/en` plus tard) | Textes dans `src/data/` → migrer au fil des phases |
| Limitation de débit | `rate-limiter-flexible` stocké dans PostgreSQL (pas de Redis) | À ajouter |
| Tests | Vitest (prix, sélection du fournisseur, machine à états, webhooks, expirations) + Playwright (parcours complet en mode test) | À ajouter |
| Vidéos | Remotion dans `apps/videos` (paquet npm séparé, pour ne pas mélanger ses dépendances avec celles du site), qui lit les tokens depuis un module partagé `src/design/tokens.ts` | Phase 8 |
| Suivi d'erreurs | Sentry (`@sentry/nextjs`) + une sonde de disponibilité externe | Phase 9 (comptes à créer par Chris) |
| Déploiement | Docker multi-étapes + Docker Compose (`web`, `worker`, `caddy`) sur un Droplet ; GitHub Actions : tests, build de l'image, déploiement par SSH | À créer (phase 1) |

Le site reste à la racine du dépôt (pas de déplacement dans `apps/web`) : on évite de déplacer tous les fichiers pour rien, et seul `apps/videos` est ajouté.

## 6. Modèle de données : proposition à valider

Toutes les tables du §11 du cahier des charges, en anglais et en `snake_case` côté base. Principes :

- **Montants** en entiers (centimes), toujours accompagnés de leur devise. Prix de vente calculés et stockés en EUR et en USD.
- **Catalogue** : `locations` (pays, ville, code, actif, ordre) ← `provider_plans` (fournisseur, code du plan, région, vCPU, RAM, disque, coût, devise, facturation horaire ou mensuelle, licence Windows, frais de localisation, systèmes disponibles, actif) ; `offers` (minimums de ressources, mise en avant) ; `durations` (jours, active, remise) ; `price_overrides` ; `fx_rates` ; `settings` (clé/valeur typée : coefficient, marge minimale, provision de frais, seuil d'alerte, délai de grâce, rappels, délais maximaux, limites anti-abus).
- **Commande** : `quotes` (devis figé 30 min : plan retenu, prix, devise, expiration) → `orders`, qui portent la machine à états du cahier des charges **telle qu'écrite** (`draft` … `refunded`), chaque transition étant enregistrée dans `server_events` avec horodatage et acteur.
- **Renouvellements** : chaque renouvellement est une ligne `renewals` avec son propre paiement (`pending_payment` → `paid` → `applied` / `refunded`). Il prolonge le serveur sans repasser par le provisioning ni modifier le statut de la commande d'origine.
- **Serveur** : `servers` (fournisseur, identifiant chez le fournisseur, IP, identifiant, mot de passe chiffré, version de Windows, dates, coût réel). Chaque tentative chez un fournisseur est tracée, pour la bascule vers le fournisseur suivant et pour la marge.
- **Paiement** : `payments` (fournisseur de paiement, référence, montant, devise, moyen, statut) + `stripe_events` (identifiant d'événement unique = idempotence).
- **Traçabilité** : `provider_api_logs` (appels aux API fournisseurs, secrets masqués), `email_logs`, `audit_logs`, `abuse_reports`. IP du client, horodatage et moyen de paiement conservés sur chaque commande.
- **Rôles** : `client`, `support`, `admin`.

Je propose de **remplacer la migration du prototype** par un nouveau schéma, à condition qu'aucune donnée réelle n'existe (question Q2). Sinon, j'écrirai une migration de reprise.

## 7. Proposition de contenu pour la phase 1 (Fondations)

1. **Git** : initialiser le dépôt, premier commit de l'existant tel quel (pour pouvoir revenir en arrière), puis travail sur des branches.
2. **Hygiène** : déclarer `zod`, corriger `tsconfig.json`, ajouter Vitest et le script `test`, corriger `formatEuro`.
3. **Neutraliser les failles 🔴** : mode de paiement explicite, seed protégé, lien `/acces` désactivé et remplacé par l'espace client, webhook qui ne livre plus rien directement.
4. **Nouveau schéma Prisma**, migration, et seed du catalogue de départ : les 3 offres du cahier des charges, les durées 1/7/30/90 jours, des villes, des plans fournisseurs (coûts à fournir, Q7), les taux de change et les paramètres.
5. **Module `pricing`** pur et testé, avancé de la phase 2 : l'accueil doit continuer à afficher des prix une fois le nouveau schéma en place, et l'admin doit voir les marges.
6. **Authentification** : bibliothèque choisie (Q3), rôles, vérification d'e-mail, mot de passe oublié (e-mails en console en dev), 2FA obligatoire pour l'admin.
7. **Squelette admin** : navigation, écrans Catalogue (offres, villes, plans, durées, prix forcés, taux, coefficients, seuil de marge) et Paramètres, journal d'audit alimenté à chaque modification.
8. **Site existant** : la section Tarifs lit les nouvelles offres. Rien d'autre ne change visuellement dans cette phase.
9. **Déploiement de test** sur DigitalOcean : Dockerfile, Compose (`web`, `worker`, `caddy`), CI GitHub Actions. Dépend des accès (Q1, Q6).

Critère de fin, repris du cahier des charges : l'admin modifie le catalogue, et le site existant fonctionne toujours.

## 8. Questions

### À trancher avant la phase 1

| # | Question | Ma recommandation |
| --- | --- | --- |
| Q1 | **Git** : j'initialise le dépôt en local maintenant ? Quel dépôt GitHub (compte, nom, privé) pour la CI ? | Oui, dépôt privé |
| Q2 | **Le site est-il déjà en ligne quelque part** (hébergeur, URL) ? La base locale contient-elle des données à conserver ? | Si rien n'est en ligne et qu'aucune donnée n'est à garder, je repars d'un schéma propre |
| Q3 | **Authentification** : Better Auth ou Auth.js ? | Better Auth (2FA, vérification d'e-mail, réinitialisation et limitation de débit fournies) |
| Q4 | **Code du prototype** (configurateur, commande, accès, livraison) : d'accord pour le remplacer progressivement, en gardant le site public fonctionnel à chaque étape ? | Oui |
| Q5 | **Graphie de la marque** : « RdpFlex » (logo actuel) ou « RDPFlex » (cahier des charges, e-mails) ? | « RDPFlex », comme le domaine et le cahier des charges, avec le logo mis à jour |
| Q6 | **DigitalOcean** : créez-vous le Droplet et la base managée vous-même, ou me fournissez-vous un jeton d'API limité à ce projet ? | Création par vous, ou jeton limité (je ne crée pas de compte) |
| Q7 | **Coûts des plans fournisseurs** : pouvez-vous me transmettre le « Dossier de présentation (coûts) » du 5 octobre, ainsi que le coefficient, la marge minimale, la provision pour frais de paiement et le seuil d'alerte de marge souhaités ? | Sans ces chiffres, je mets des valeurs d'exemple clairement marquées comme telles |
| Q8 | **Modèle d'états** : la commande porte la machine à états du cahier des charges telle quelle, et les renouvellements ont leur propre petit cycle de paiement (§6). D'accord ? | Oui |
| Q9 | **Cartes bento** (« Fonctionnalités ») : elles sont déjà animées en code, légères et nettes. Les garder en animation dans la page, et réserver les vidéos à la hero, aux étapes, aux localisations, au guide, à l'espace client et aux coulisses ? | Les garder |
| Q10 | **Droits sur le modèle graphique** « Fluxframe » : avez-vous une licence qui autorise sa reproduction en code ? | À vérifier avant la phase 9 |
| Q11 | **i18n** : next-intl, avec un préfixe `/en` le jour où l'anglais arrive ? | Oui |

### Questions du cahier des charges, et phase qu'elles bloquent

| # | Question | Bloque | Valeur provisoire si pas de réponse |
| --- | --- | --- | --- |
| 1 | Société titulaire du compte Stripe | Phase 3 (crypto) et phase 9 | Compte Stripe de test |
| 2 | Offres définitives | Phase 2 | Valeurs de départ du cahier des charges |
| 3 | Durées et délai de grâce | Phase 1 (seed) et phase 6 | 1/7/30/90 jours ; délai de grâce de 3 jours |
| 4 | Langue(s) et devise par défaut | Phase 2 | Français, EUR |
| 5 | Prestataire d'e-mails | Phase 4 | Console en dev, Resend ensuite |
| 6 | Bitcoin ou autres cryptos | Phase 3 | USDC via Stripe uniquement |
| 7 | Mot de passe dans l'e-mail ou lien sécurisé | Phase 4 | Mot de passe dans l'e-mail, réglage admin pour basculer |
| 8 | Accord écrit des fournisseurs pour la revente | Phase 5 | — (bloquant) |
| 9 | Accès : dépôt Git, DigitalOcean, comptes fournisseurs, Stripe en mode test | Phase 1 (Git, DigitalOcean), phase 3 (Stripe), phase 5 (fournisseurs) | — |

## 9. Comment vérifier ce document

- `docs/DESIGN_SYSTEM.md` : comparer les tokens avec `src/app/globals.css` et les composants cités.
- Mesures : `npm run typecheck`, `npm run lint`, `npm run build` (serveur de dev arrêté). Pour Lighthouse : lancer `npm run build`, puis le site en mode production, puis Lighthouse en profil mobile sur `/`.
- Problèmes du §4 : chaque ligne cite le fichier concerné.
