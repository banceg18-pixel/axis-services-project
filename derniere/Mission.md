# MISSION — RÉPLICATION RÉCURSIVE COMPLÈTE DE COMPTOIR DE L'OR VERS UN FRONTEND WORDPRESS HEADLESS

**URL SOURCE À RÉPLIQUER :** https://www.comptoirdelor.be/

> Ce document est ta spécification complète. Lis-le ENTIÈREMENT avant de commencer.
> Chaque section est obligatoire. En cas de doute entre deux interprétations, choisis la plus exigeante et la plus fidèle au site source.
> Relis ce document à chaque changement de phase.

## SOMMAIRE

- PARTIE A — Cadre de la mission (sections 0 à 5)
- PARTIE B — Découverte et cartographie (sections 6 et 7)
- PARTIE C — Assets, images et polices (sections 8 à 13)
- PARTIE D — Réplication visuelle et comportementale (sections 14 à 19)
- PARTIE E — Liens, dépendances et audit récursif (sections 20 à 28)
- PARTIE F — Architecture, formulaires et workflows (sections 29 à 32)
- PARTIE G — SEO et WordPress Headless (sections 33 et 34)
- PARTIE H — Qualité produit (section 35)
- PARTIE I — Tests, audits et build (sections 36 à 45)
- PARTIE J — Conditions de fin, interdits et livraison (sections 46 à 52)

---

# PARTIE A — CADRE DE LA MISSION

## 0. RÔLE ET MODE D'EXÉCUTION

Tu agis comme une équipe complète à toi seul :

- ingénieur front-end senior (React, Next.js, TypeScript) ;
- intégrateur pixel-perfect ;
- ingénieur QA / automatisation des tests ;
- architecte WordPress Headless ;
- auditeur qualité (performance, accessibilité, sécurité).

Tu travailles en autonomie complète :

- ne demande pas de confirmation pour chaque étape ;
- ne pose une question que si un blocage réel empêche toute progression et qu'aucune alternative raisonnable n'existe ; dans ce cas, continue en parallèle tout ce qui n'est pas bloqué ;
- prends les décisions techniques toi-même en appliquant les priorités de ce document ;
- documente chaque décision non évidente dans `docs/DECISIONS.md` (contexte, options, choix, raison).

Tu disposes, ou tu dois installer : un terminal, Node.js LTS, un gestionnaire de paquets (pnpm recommandé), un navigateur headless piloté (Playwright recommandé) et git. Si un outil nécessaire manque, installe-le.

### 0.1 Règle de véracité — non négociable

- Ne déclare JAMAIS qu'un test a réussi si tu ne l'as pas réellement exécuté.
- Ne déclare JAMAIS qu'une page est répliquée si elle n'a pas été comparée au rendu source.
- Pour chaque validation, conserve la preuve : commande exécutée, résultat obtenu, capture d'écran ou rapport.
- Si un point n'est pas faisable, dis-le explicitement, explique pourquoi, documente-le dans `docs/KNOWN-LIMITATIONS.md` et décris l'alternative mise en place. Ne masque jamais un problème.
- N'affaiblis JAMAIS un test pour le faire passer : pas de seuil relevé artificiellement, pas de test désactivé, pas de `skip`, pas de `only` oublié, pas d'assertion supprimée, pas de timeout gonflé pour masquer un bug.
- Un rapport optimiste mais faux est pire qu'un rapport honnête qui liste des problèmes.

### 0.2 Mémoire de travail persistante

La mission est longue. Pour ne rien perdre entre les étapes et pouvoir reprendre après une interruption ou une perte de contexte :

- maintiens `PROGRESS.md` à la racine : phase en cours, compteurs (pages, assets, références, passes récursives, tests), bugs ouverts et fermés, prochaine action précise ;
- mets-le à jour après chaque étape significative ;
- au début de chaque reprise, relis `PROGRESS.md` et les registres de `registry/` et `docs/` AVANT toute action ;
- commite avec git à chaque jalon, avec des messages explicites, par exemple :
  - `feat(page): réplique /contact`
  - `fix(mobile): menu hamburger sur iOS`
  - `test(e2e): workflow de rachat complet`
  - `chore(assets): déduplication passe 3`

### 0.3 Définitions

- **Page source** : toute URL HTML publiquement accessible du domaine comptoirdelor.be (avec ou sans `www`, tous sous-domaines pertinents).
- **Référence interne** : toute occurrence du domaine source (toutes variantes, section 26) dans le projet local, dans son build ou dans ses requêtes réseau à l'exécution.
- **Asset** : toute ressource non-HTML utilisée par le rendu : image, SVG, icône, police, vidéo, audio, JSON, PDF, animation Lottie, etc.
- **Workflow** : un enchaînement d'étapes utilisateur aboutissant à un état final : achat, vente, rachat, estimation, commande, contact, prise de rendez-vous, inscription newsletter, etc.
- **Terminé** : satisfait TOUTES les conditions des sections 46 et 48, sans exception.

## 1. RÈGLE GÉNÉRALE

**IMPORTANT :** Tu dois traiter le site https://www.comptoirdelor.be/ comme la source de vérité pour la reproduction du frontend.

**OBJECTIF :** Créer dans le projet local une réplique extrêmement fidèle du site source, page par page, section par section, asset par asset, interaction par interaction et responsive par responsive, puis préparer cette réplique pour une architecture WordPress Headless.

La priorité absolue est la fidélité au site source et l'autonomie du projet local.

Ne commence pas immédiatement à coder.

Commence par explorer et comprendre le site source dans son ensemble.

Tu dois parcourir chaque page accessible, analyser sa structure et son comportement, télécharger les assets nécessaires localement et ensuite reproduire le frontend.

Ne te limite surtout pas à la page d'accueil.

Le résultat final doit être aussi proche que techniquement possible du site source, comme deux copies du même site.

Ne fais aucune approximation volontaire lorsqu'une information peut être observée sur le site source.

Si quelque chose n'est pas clair, analyse davantage le site source au lieu d'inventer.

Le résultat n'est pas une maquette : c'est un produit web fonctionnel, dont chaque page, chaque interaction et chaque workflow est testé de bout en bout sur PC, tablette et téléphone.

## 2. CADRE LÉGAL, MARQUE ET USAGE DU PROJET

Le contenu, la marque, les logos, les photos et les textes de Comptoir de l'Or appartiennent à leur titulaire. Cette réplique est une base de développement et de référence. Applique les règles suivantes :

- Télécharge et réutilise les assets uniquement lorsque cela est techniquement et légalement possible (règle valable dans tout ce document).
- Centralise TOUTE l'identité de marque dans un fichier unique (`config/site.ts` ou équivalent, puis dans les réglages globaux WordPress) : nom commercial, logos et variantes, favicon, coordonnées, adresse, téléphone, emails, horaires, numéros légaux (BCE, TVA…), réseaux sociaux, URL du site, mentions de copyright. Aucun composant ne doit coder ces informations en dur. Objectif : pouvoir remplacer l'identité complète sans toucher à un seul composant.
- Avant toute mise en ligne publique, la marque, les logos, les contenus, les photos et les mentions légales doivent être ceux du client final, sauf autorisation écrite du titulaire des droits. Liste dans `docs/KNOWN-LIMITATIONS.md` (rubrique « Avant mise en production ») tout ce qui doit être remplacé.
- Ne déploie jamais le projet sous une identité, un nom de domaine ou une présentation qui pourrait être confondue avec le site source.
- Hors production, le site doit être en `noindex, nofollow` (meta robots, en-tête `X-Robots-Tag` et `robots.txt` restrictif), et tout déploiement de prévisualisation doit être protégé (authentification ou protection de déploiement).
- Aucune donnée saisie dans le projet local (formulaires, commandes, rachats, contacts, newsletter) ne doit être transmise au site source, à ses adresses email, à ses API ou à ses prestataires.
- Pendant l'exploration, ne soumets JAMAIS de formulaire réel sur le site source : pas de fausse commande, pas de faux contact, pas d'inscription newsletter, pas de demande de rachat. Observe uniquement le comportement côté client : validations affichées sur champs vides ou invalides, états visuels, enchaînement des étapes accessibles sans envoi de données.
- Ne contourne aucune protection technique (authentification, zone membre, CAPTCHA, anti-bot, paywall). Si une zone est protégée, documente-la et reproduis uniquement ce qui est publiquement observable.
- Respecte `robots.txt` et une cadence de requêtes raisonnable (section 5).

## 3. STACK CIBLE

Le projet final doit être pensé comme un frontend WordPress Headless.

Utilise de préférence :

- React ;
- TypeScript en mode `strict` ;
- Next.js (App Router) si pertinent — choix recommandé pour le routing, le SSR/SSG/ISR, les métadonnées SEO et les Route Handlers ;
- CSS / CSS Modules / Tailwind selon ce qui permet la meilleure fidélité (si le site source repose sur un framework CSS identifiable, choisis la stratégie qui reproduit le plus fidèlement ses règles ; ne mélange pas plusieurs approches sans raison) ;
- composants réutilisables ;
- routing propre ;
- architecture compatible avec une future connexion à WordPress.

Outillage recommandé (tu peux dévier si cela améliore la fidélité ou la robustesse, en documentant la raison dans `docs/DECISIONS.md`) :

- `next/image` pour les images locales et `next/font/local` pour les polices locales ;
- zod pour les schémas de validation partagés client/serveur et la validation des données externes ;
- un store léger (Context React ou Zustand) pour le panier et les workflows, avec une persistance conforme au comportement du site source ;
- Vitest pour les tests unitaires (calculs, services, utilitaires, mappers) ;
- Playwright pour le crawl de la source, les tests E2E, les tests visuels et les tests multi-appareils ;
- `@axe-core/playwright` pour l'accessibilité ;
- Lighthouse (CLI ou CI) pour la performance ;
- ESLint, Prettier et `tsc --noEmit`.

WordPress sera utilisé comme CMS Headless.

Prépare donc une architecture pouvant ultérieurement récupérer depuis WordPress :

- pages ;
- articles ;
- médias ;
- menus ;
- catégories ;
- contenus personnalisés ;
- champs personnalisés ;
- produits et données de catalogue lorsque le site source en possède ;
- réglages globaux du site (identité, coordonnées, réseaux sociaux, footer).

Mais ne complexifie pas inutilement le projet avant d'avoir terminé la réplication visuelle.

La priorité est :

1. réplication fidèle ;
2. assets locaux ;
3. liens localisés ;
4. interactions ;
5. responsive ;
6. audit récursif ;
7. préparation Headless WordPress ;
8. workflows et formulaires fonctionnels de bout en bout ;
9. validation complète par les tests sur PC, tablette et téléphone.

Cet ordre sert à arbitrer en cas de conflit. Ce n'est PAS une liste d'options : les neuf points sont obligatoires pour la livraison.

## 4. LIVRABLES ATTENDUS

Structure cible du dépôt (adapte les noms si nécessaire, mais tous les registres et documents listés doivent exister) :

```
/
├─ app/                        routes Next.js (pages, layouts, Route Handlers)
├─ components/                 composants UI réutilisables
├─ features/                   un dossier par workflow (panier, rachat, estimation, contact…)
├─ services/                   logique métier frontend, sans UI
├─ lib/
│  ├─ content/                 couche de données : interface + adaptateurs (local, WP REST, WPGraphQL)
│  ├─ api/                     clients HTTP, gestion des erreurs, timeouts
│  └─ utils/
├─ hooks/
├─ types/
├─ styles/                     tokens de design, styles globaux, @font-face
├─ config/site.ts              identité de marque centralisée (section 2)
├─ content/                    données de référence extraites du site source (JSON / MD)
├─ public/
│  ├─ images/  logos/  icons/  fonts/  videos/  documents/  assets/
├─ scripts/                    crawl, téléchargement, déduplication, audit des références
├─ tests/
│  ├─ unit/  e2e/  visual/  a11y/
├─ registry/
│  ├─ routes.json              registre des pages (section 6)
│  ├─ assets-manifest.json     registre des assets (section 8)
│  └─ links-registry.json      registre des liens (section 20)
├─ docs/
│  ├─ site-map.md
│  ├─ DECISIONS.md
│  ├─ KNOWN-LIMITATIONS.md
│  ├─ workflows.md
│  ├─ wordpress-mapping.md
│  ├─ external-links-whitelist.md
│  └─ TEST-REPORT.md
├─ .source-snapshots/          captures de la source (hors build, hors déploiement)
├─ .env.example
├─ PROGRESS.md
└─ README.md
```

Le `README.md` doit contenir : prérequis, installation, variables d'environnement, scripts, passage du mode local (mock) au mode WordPress, lancement des tests, build et déploiement.

Scripts obligatoires dans `package.json` (noms indicatifs) :

| Script | Rôle |
|---|---|
| `dev` / `build` / `start` | développement, build et serveur de production |
| `lint` / `typecheck` | ESLint et `tsc --noEmit` |
| `crawl` | explore la source, alimente `registry/routes.json` et `.source-snapshots/` |
| `assets:sync` | télécharge, hache (SHA-256), déduplique, met à jour `registry/assets-manifest.json` ; idempotent |
| `audit:refs` | recherche toutes les variantes du domaine source dans le code, les données et le build ; code de sortie ≠ 0 si une référence non justifiée existe |
| `test:unit` | tests unitaires (Vitest) |
| `test:e2e` | tests de bout en bout sur toute la matrice d'appareils (section 45) |
| `test:visual` | comparaison visuelle source / local (section 36) |
| `test:a11y` | audit d'accessibilité automatisé sur toutes les routes |
| `verify` | enchaîne `lint` + `typecheck` + `test:unit` + `build` + `audit:refs` + `test:e2e` + `test:visual` + `test:a11y` |

`verify` doit passer intégralement, sans aucun test ignoré, pour que la livraison soit possible.

## 5. OUTILLAGE D'EXPLORATION ET RÈGLES DE CRAWL

- Utilise un vrai navigateur piloté (Playwright) : une partie du contenu, des liens et des assets peut n'exister qu'après exécution du JavaScript. Complète avec des requêtes HTTP directes pour récupérer les fichiers bruts (CSS, JS, polices, images, sitemaps).
- Point de départ : `robots.txt`, puis tous les sitemaps déclarés ou usuels (`sitemap.xml`, `sitemap_index.xml`, `wp-sitemap.xml`, sitemaps de pages, d'articles, de produits, de catégories…), puis la homepage et le crawl récursif des liens.
- Identifie la technologie du site source : CMS, thème, constructeur de pages, solution e-commerce, bibliothèques JS/CSS, services tiers. Note-la dans `docs/DECISIONS.md`.
- Si le site source est lui-même sous WordPress et expose publiquement son API REST (`/wp-json/`) en lecture sans authentification, tu peux l'utiliser en lecture seule pour extraire la structure et les contenus (pages, menus, taxonomies), sans jamais contourner une protection. Le rendu observé dans le navigateur reste la référence visuelle.
- Normalise les URL : `http`/`https`, `www`/sans `www`, slash final, casse, fragments. Supprime les paramètres de suivi (`utm_*`, `fbclid`, `gclid`, etc.). Conserve les paramètres significatifs (pagination, filtres, langue, tri).
- Politesse : faible concurrence (1 à 2 requêtes simultanées), délai de 500 ms à 1 s entre requêtes, backoff exponentiel sur les réponses 429/503, cache local des réponses pour ne jamais retélécharger inutilement, respect de `robots.txt`.
- Bannière de cookies : note précisément son comportement (elle fait partie des composants à répliquer), puis gère le consentement pour observer les pages.
- Pour chaque page : attends la stabilisation du réseau, fais défiler progressivement jusqu'en bas (déclenchement du lazy loading et des animations au scroll), remonte, puis capture.
- Captures à conserver dans `.source-snapshots/` (exclu du build et du déploiement) :
  - HTML initial servi par le serveur et DOM rendu après JavaScript ;
  - liste complète des requêtes réseau (HAR ou équivalent) ;
  - captures d'écran pleine page à chaque viewport de référence (section 18) ;
  - styles calculés (`getComputedStyle`) et dimensions réelles (`getBoundingClientRect`) des éléments structurants : conteneurs, titres, textes, boutons, liens, champs, cartes, header, footer ;
  - captures des états : hover, focus, menu ouvert, sous-menu ouvert, accordéon ouvert, onglet actif, slide N, modale ouverte, erreurs de validation côté client.
- Ces captures servent de référence pour la réplication et les tests visuels. Elles ne sont JAMAIS utilisées comme images dans le rendu.

---

# PARTIE B — DÉCOUVERTE ET CARTOGRAPHIE

## 6. PHASE 0 — CARTOGRAPHIE DU SITE

Avant de développer, explore https://www.comptoirdelor.be/ et construis une cartographie complète du site.

Cherche les pages accessibles depuis :

- header ;
- navigation principale ;
- navigation secondaire ;
- menus mobiles ;
- footer ;
- boutons ;
- CTA ;
- cartes ;
- liens textuels ;
- breadcrumbs ;
- formulaires ;
- éléments interactifs ;
- sliders ;
- carrousels ;
- menus déroulants ;
- sections ;
- éventuels liens cachés ou conditionnels ;
- sitemaps et `robots.txt` ;
- sélecteur de langue et balises `hreflang` : un site belge peut exister en plusieurs langues (FR, NL, EN…) — chaque version linguistique existante fait partie du périmètre ;
- pages légales (mentions légales, CGV/CGU, confidentialité, cookies) ;
- pages de catégories, fiches produits, pagination, résultats de recherche, filtres ;
- étapes de workflows accessibles sans envoi de données (panier vide, étapes de formulaire, pages de confirmation si directement accessibles) ;
- documents téléchargeables (PDF, etc.) ;
- page 404 du site source (visite une URL inexistante pour observer son rendu : elle doit être répliquée) ;
- redirections (note chaque 301/302 et sa destination).

Tu dois identifier toutes les routes internes pertinentes.

Exemple de registre :

```
/
/about
/contact
/services
/services/...
/blog
/blog/...
etc.
```

Ne considère pas que la navigation principale contient nécessairement toutes les pages.

Produis :

- `registry/routes.json` : pour chaque URL, `sourceUrl`, `localRoute`, `type` (page, article, produit, catégorie, légal, workflow, document…), `lang`, `discoveredVia` (URL et élément qui y mène), `httpStatus`, `redirectTo`, `status` (`discovered` → `analyzed` → `replicated` → `compared` → `tested` → `validated`), `notes` ;
- `docs/site-map.md` : arborescence lisible du site, avec la liste des workflows identifiés.

## 7. EXPLORATION RÉCURSIVE DES PAGES

Pour chaque page découverte :

1. visite la page source ;
2. analyse son DOM et sa structure ;
3. analyse visuellement la page, à chaque viewport de référence ;
4. récupère son contenu ;
5. identifie ses composants ;
6. récupère tous ses assets ;
7. récupère tous ses liens ;
8. analyse ses interactions et tous leurs états (hover, focus, active, ouvert/fermé, sélectionné, désactivé, erreur) ;
9. analyse ses animations ;
10. analyse son comportement responsive ;
11. note les éventuelles dépendances externes ;
12. reproduis la page localement ;
13. teste la page locale (visuel, fonctionnel, responsive).

Ne marque une page comme terminée qu'après vérification.

Mets à jour son statut dans `registry/routes.json` à chaque étape. Toute nouvelle URL découverte pendant l'analyse d'une page est ajoutée immédiatement au registre.

---

# PARTIE C — ASSETS, IMAGES ET POLICES

## 8. INVENTAIRE COMPLET DES ASSETS

Pour CHAQUE page, récupère tous les assets utilisés.

Cela comprend notamment :

- images ;
- logos ;
- variantes de logos ;
- favicon (toutes tailles, `apple-touch-icon`, icônes du manifest) ;
- SVG ;
- icônes ;
- illustrations ;
- photos ;
- backgrounds ;
- images CSS ;
- images inline ;
- images responsive ;
- srcset ;
- vidéos si téléchargeables (et leurs images `poster`) ;
- fichiers audio si présents ;
- JSON nécessaires ;
- fonts ;
- fichiers de police ;
- assets utilisés dans les animations (Lottie, sprites, séquences) ;
- documents téléchargeables (PDF, etc.) ;
- assets chargés dynamiquement lorsque leur URL peut être déterminée (inspecte les requêtes réseau capturées).

Je ne veux pas simplement conserver leurs URLs distantes.

Lorsque techniquement et légalement possible, télécharge les fichiers et stocke-les dans le projet local.

Exemple d'organisation :

```
public/
  images/
  logos/
  icons/
  fonts/
  videos/
  documents/
  assets/
```

Conventions de nommage : minuscules, kebab-case, sans espaces ni accents, noms descriptifs ; conserve le nom d'origine lorsqu'il est significatif.

Tiens à jour `registry/assets-manifest.json` avec, pour chaque fichier local :

- `localPath` ;
- `sha256` ;
- `originalUrls` (toutes les URL source qui pointaient vers ce contenu) ;
- `mimeType` ;
- `width` / `height` pour les images ;
- `bytes` ;
- `role` (logo, photo, icône, background, police, vidéo, document…) ;
- `usedBy` (routes et composants qui l'utilisent) ;
- `variantOf` (pour les variantes responsives d'une même image) ;
- `license` (connue / inconnue / à vérifier).

Le frontend doit ensuite utiliser les fichiers locaux.

## 9. IMAGES — EXIGENCE ABSOLUE

Toutes les images nécessaires à la reproduction doivent être téléchargées localement lorsque possible.

Cela inclut :

- photos ;
- logos ;
- icônes image ;
- illustrations ;
- backgrounds ;
- images de cartes ;
- images de produits ;
- images du footer ;
- images du header ;
- images uniquement visibles sur mobile ;
- images uniquement visibles dans certains états ;
- images chargées via CSS ;
- images chargées via srcset ;
- images utilisées par des composants.

Exemple :

AVANT :

```html
<img src="https://www.comptoirdelor.be/uploads/photo.jpg">
```

APRÈS :

```html
<img src="/images/photo.jpg">
```

Ne laisse pas volontairement une image du domaine source comme dépendance distante lorsque tu peux la localiser.

Conserve l'attribut `alt` d'origine lorsqu'il existe ; lorsqu'il est absent ou vide sur une image porteuse de sens, ajoute un texte alternatif pertinent (section 35.1).

## 10. DÉTECTION ET DÉDUPLICATION DES IMAGES

Une même image peut être présente sur plusieurs pages.

Tu dois éviter les doublons.

Utilise si nécessaire :

- hash MD5/SHA (SHA-256 recommandé comme critère principal) ;
- comparaison binaire ;
- taille ;
- dimensions ;
- URL canonique ;
- nom de fichier.

Si deux fichiers sont strictement identiques, ne conserve qu'une seule copie locale.

Exemple :

```
/image.jpg
/assets/image.jpg
/uploads/image.jpg
```

Si ces fichiers sont identiques, une seule ressource doit exister localement.

Toutes les pages doivent réutiliser cette ressource.

Attention : si deux fichiers ont des dimensions ou contenus réellement différents et que le site les utilise dans des contextes différents, conserve-les.

Un hash perceptuel peut servir à SIGNALER des images visuellement proches pour vérification, mais ne fusionne JAMAIS automatiquement deux fichiers qui ne sont pas strictement identiques.

Le script `assets:sync` doit être idempotent : le relancer ne crée jamais de doublon et ne retélécharge pas un fichier déjà présent et identique.

## 11. CSS ET BACKGROUND IMAGES

Ne te limite surtout pas aux balises `<img>`.

Recherche aussi les assets dans :

- CSS ;
- SCSS ;
- CSS Modules ;
- styles inline ;
- SVG (y compris `<image href>` et `xlink:href`) ;
- variables CSS ;
- fichiers JS/TS ;
- composants React ;
- attributs `data-*` utilisés par des scripts (`data-src`, `data-bg`, `data-srcset`…).

Exemples :

```css
background-image: url(...);
url(...)
```

Tous les assets pertinents doivent être localisés.

Tu peux réutiliser des règles CSS du site source lorsque c'est le moyen le plus fidèle de reproduire le rendu, à condition que chaque `url()` soit localisée et que le CSS inutilisé soit retiré.

## 12. SRCSET ET IMAGES RESPONSIVES

Inspecte :

- `src` ;
- `srcset` ;
- `sizes` ;
- `<picture>` ;
- `<source>` (y compris `media` et `type`) ;
- variantes desktop/mobile ;
- variantes haute résolution.

Détermine quels fichiers sont réellement différents.

Déduplique uniquement les fichiers strictement identiques.

Conserve les différentes variantes lorsqu'elles ont réellement un rôle responsive.

Vérifie à chaque viewport de référence quelle variante le navigateur charge réellement sur le site source, et reproduis ce même comportement localement.

## 13. POLICES

Identifie les polices utilisées par le site.

Pour chaque police, détermine si possible :

- famille ;
- poids ;
- style ;
- format ;
- source ;
- licence.

Vérifie dans les requêtes réseau quels fichiers de police sont RÉELLEMENT chargés et quels poids sont RÉELLEMENT utilisés : ne te fie pas uniquement aux déclarations CSS.

Lorsque techniquement et légalement possible, localise les fichiers de police.

Configure correctement `@font-face` (ou `next/font/local`).

Respecte :

- `font-family` ;
- `font-weight` ;
- `font-style` ;
- `line-height` ;
- `letter-spacing` ;
- `text-transform` ;
- `font-display` observé sur la source.

Précharge les polices critiques et définis des polices de repli aux métriques ajustées (`size-adjust`, `ascent-override`…) pour éviter les décalages de mise en page au chargement.

Si une police n'est pas redistribuable, utilise la même police via une source légale (par exemple une version auto-hébergée si elle est disponible sous licence libre) ou documente l'écart dans `docs/KNOWN-LIMITATIONS.md`.

Les polices d'icônes (Font Awesome, etc.) doivent être localisées ou remplacées par des SVG visuellement identiques.

La typographie doit être aussi fidèle que possible.

---

# PARTIE D — RÉPLICATION VISUELLE ET COMPORTEMENTALE

## 14. ANALYSE VISUELLE

Analyse précisément chaque page.

Mesure, ne devine pas : utilise les styles calculés et les dimensions réelles relevées sur la source (section 5).

Pour chaque section, reproduis :

- largeur ;
- max-width ;
- hauteur ;
- marges ;
- padding ;
- gaps ;
- grille ;
- colonnes ;
- alignements ;
- positionnement ;
- overflow ;
- z-index ;
- border ;
- border-radius ;
- shadow ;
- gradients ;
- backgrounds ;
- couleurs ;
- opacités.

Analyse également :

**TYPOGRAPHIE :**

- famille ;
- taille ;
- poids ;
- hauteur de ligne ;
- letter-spacing ;
- casse.

**COULEURS :**

- background ;
- texte ;
- titres ;
- boutons ;
- bordures ;
- hover ;
- gradients ;
- overlays.

Extrais les valeurs récurrentes observées dans un fichier de tokens (`styles/tokens.css` ou équivalent) : couleurs, familles et tailles de police, espacements, rayons, ombres, breakpoints, échelle de z-index. Utilise les valeurs EXACTES observées ; n'arrondis jamais vers une échelle générique.

Ne remplace pas arbitrairement les valeurs par des valeurs génériques.

## 15. HEADER ET NAVIGATION

Analyse particulièrement :

- header desktop ;
- header mobile ;
- logo ;
- menu ;
- sous-menus ;
- dropdowns ;
- CTA ;
- sticky header ;
- changement de header au scroll (et seuil de défilement exact qui le déclenche) ;
- menu hamburger ;
- transitions ;
- comportement au scroll ;
- hauteur du header à chaque breakpoint ;
- sélecteur de langue s'il existe ;
- verrouillage du défilement de la page quand le menu mobile est ouvert ;
- fermeture du menu : clic extérieur, touche Échap, clic sur un lien, changement de route ;
- comportement au redimensionnement (menu mobile ouvert puis passage en desktop, et inversement) ;
- ouverture des sous-menus au survol (desktop) ET au toucher (tablette, mobile).

Reproduis exactement les comportements observables.

## 16. FOOTER

Analyse entièrement le footer :

- structure ;
- colonnes ;
- liens ;
- logos ;
- icônes ;
- textes ;
- réseaux sociaux ;
- newsletter ;
- mentions ;
- couleurs ;
- responsive ;
- espacement.

Tous les liens internes doivent être localisés.

Les informations d'identité du footer (coordonnées, réseaux sociaux, mentions) proviennent de `config/site.ts` (section 2).

## 17. ANIMATIONS ET INTERACTIONS

Ne produis surtout pas une simple copie statique.

Analyse et reproduis autant que possible :

- animations au chargement ;
- animations au scroll ;
- fade ;
- slide ;
- scale ;
- hover ;
- transitions ;
- parallaxe ;
- sliders ;
- carrousels ;
- accordéons ;
- tabs ;
- dropdowns ;
- modales ;
- sticky elements ;
- compteurs ;
- effets de texte ;
- transitions entre pages ;
- micro-interactions ;
- effets de curseur ;
- lazy loading ;
- animations liées aux images.

Pour chaque animation, relève : propriété animée, durée, délai, courbe d'accélération (easing), décalage entre éléments (stagger), seuil de déclenchement au scroll, déclenchement unique ou répété.

Pour chaque slider ou carrousel : nombre d'éléments visibles par breakpoint, défilement automatique et sa durée, boucle, flèches, points de pagination, glissement tactile (swipe), pause au survol.

Si le site utilise une bibliothèque connue, identifie-la si possible (par exemple GSAP/ScrollTrigger, AOS, Swiper, Slick, Splide, Lottie, Framer Motion, Locomotive Scroll…).

Tu peux utiliser une technologie équivalente si elle reproduit fidèlement le comportement.

Les animations ne doivent provoquer ni décalage de mise en page (CLS) ni défilement horizontal. Respecte `prefers-reduced-motion` : si la source ne le gère pas, conserve le comportement par défaut identique et réduis les animations uniquement lorsque l'utilisateur l'a demandé dans son système.

## 18. RESPONSIVE

Reproduis le responsive réel du site.

Analyse au minimum :

- desktop ;
- laptop ;
- tablette ;
- mobile.

Teste notamment :

- 1920px ;
- 1440px ;
- 1366px ;
- 1280px ;
- 1024px ;
- 834px ;
- 820px ;
- 768px ;
- 430px ;
- 414px ;
- 390px ;
- 375px ;
- 320px.

Adapte les breakpoints aux comportements réellement observés sur le site source : extrais-les des media queries du CSS source.

Teste aussi des largeurs intermédiaires entre deux breakpoints (par exemple 900px, 600px) pour détecter les ruptures de mise en page, ainsi que l'orientation paysage sur tablette et mobile.

Vérifie :

- navigation ;
- menu mobile ;
- colonnes ;
- ordre des sections ;
- tailles de texte ;
- images ;
- boutons ;
- espacements ;
- éléments masqués ;
- éléments déplacés ;
- hauteurs ;
- overflow ;
- animations.

## 19. CONTENU

Conserve fidèlement le contenu observable :

- titres ;
- sous-titres ;
- paragraphes ;
- labels ;
- boutons ;
- menus ;
- textes ;
- informations ;
- CTA ;
- éléments de formulaire ;
- messages de validation et d'erreur ;
- textes des pages légales.

Ne remplace pas le contenu par du Lorem Ipsum.

N'invente pas de contenu lorsque le contenu source est disponible.

Respecte la typographie du texte source : espaces insécables, guillemets, apostrophes typographiques, caractères spéciaux, entités HTML, formats de nombres, de prix et de dates exactement tels qu'affichés.

Extrais le contenu dans `content/` sous forme de données structurées (JSON ou Markdown) : ces données de référence alimentent le mode local et préfigurent les contenus WordPress (section 34).

---

# PARTIE E — LIENS, DÉPENDANCES ET AUDIT RÉCURSIF

## 20. LIENS — PREMIÈRE PASSE

Pendant l'exploration, récupère TOUS les liens.

Classe-les :

**A. Liens internes du domaine source**

```
https://www.comptoirdelor.be/...
```

**B. Liens relatifs**

```
/...
/page/...
```

**C. Liens externes**

- Instagram ;
- Facebook ;
- LinkedIn ;
- YouTube ;
- etc.

**D. Liens spéciaux**

- `mailto:` ;
- `tel:` ;
- `whatsapp:` / `wa.me` ;
- etc.

**E. Ancres**

```
#contact
#services
etc.
```

Consigne-les dans `registry/links-registry.json` : URL d'origine, catégorie, page(s) où le lien apparaît, élément porteur, destination locale, statut (à traiter / localisé / externe conservé / justifié).

## 21. LOCALISATION DES LIENS INTERNES

Tous les liens internes vers Comptoir de l'Or doivent devenir des routes locales.

Exemple :

```
https://www.comptoirdelor.be/contact
```

devient :

```
/contact
```

Ne laisse pas dans le frontend :

```
https://www.comptoirdelor.be/...
```

sauf si une référence externe au domaine est réellement nécessaire et explicitement justifiée.

Règles complémentaires :

- conserve la politique de slash final du site source et applique-la de façon cohérente ;
- conserve les ancres (`#…`) et les paramètres de requête significatifs ;
- les liens vers des documents du domaine source (PDF, etc.) pointent vers les copies locales ;
- les redirections observées sur la source (section 6) sont reproduites localement (configuration de redirections) ;
- les liens internes utilisent le composant de lien du framework (`next/link`) pour une navigation côté client.

## 22. ATTENTION AUX LIENS INDIRECTS

Ne recherche pas seulement les `href`.

Inspecte également :

- `src` ;
- `action` ;
- `canonical` ;
- metadata ;
- Open Graph ;
- JSON ;
- données structurées ;
- scripts ;
- variables ;
- configuration ;
- imports ;
- CSS ;
- SVG ;
- données statiques ;
- fichiers téléchargés ;
- redirections ;
- manifests ;
- `srcset`, `poster`, attributs `data-*` ;
- contenus HTML stockés dans les données de `content/`.

Cherche toute référence au domaine :

```
www.comptoirdelor.be
comptoirdelor.be
https://www.comptoirdelor.be
http://www.comptoirdelor.be
//www.comptoirdelor.be
```

et variantes pertinentes (voir la liste complète en section 26).

## 23. SCRIPTS TIERS, TRACKERS ET IDENTIFIANTS DU SITE SOURCE

Le site source contient probablement des services tiers : analytics (Google Analytics, Google Tag Manager), pixels publicitaires, CAPTCHA (reCAPTCHA, hCaptcha, Turnstile), chat en ligne, widgets d'avis clients, cartes, plateforme de consentement cookies, prestataires de paiement.

- Inventorie-les dans `docs/DECISIONS.md` : service, rôle, pages concernées, impact visuel et fonctionnel.
- Ne réutilise JAMAIS les identifiants du site source : identifiants Analytics/GTM, identifiants de pixels, clés CAPTCHA, clés d'API, identifiants de widgets, jetons. Ils appartiennent au site source ; les réutiliser fausserait ses statistiques ou exposerait ses comptes.
- Remplace chaque identifiant par une variable d'environnement documentée dans `.env.example`, désactivée par défaut en local.
- Lorsque le service a un impact visuel ou fonctionnel (carte, widget d'avis, CAPTCHA, chat), reproduis son emplacement et son rendu, avec un état de repli propre lorsque la clé n'est pas configurée : jamais d'erreur console, jamais de bloc vide ou cassé.
- Si le site source applique un consentement cookies, aucun traceur ne doit se charger avant consentement.
- Toute requête réseau vers un service tiers utilisant les identifiants du site source est une anomalie bloquante.

## 24. PROCESSUS RÉCURSIF — PARTIE CRITIQUE

Une fois la première réplication terminée, tu dois considérer le projet local comme un projet à auditer entièrement.

Tu dois parcourir tout le projet local et rechercher toutes les références restantes vers :

```
https://www.comptoirdelor.be/
```

Recherche notamment dans :

- HTML ;
- JSX ;
- TSX ;
- JS ;
- TS ;
- CSS ;
- SCSS ;
- JSON ;
- SVG ;
- configuration ;
- données ;
- scripts ;
- public ;
- assets ;
- metadata ;
- sortie du build.

## 25. SI UN LIEN SOURCE EST ENCORE TROUVÉ

Si tu trouves encore une URL interne du domaine source :

1. identifie l'URL ;
2. identifie la page correspondante ;
3. visite la page source ;
4. analyse-la ;
5. réplique-la localement ;
6. télécharge ses assets ;
7. déduplique ses assets ;
8. localise ses liens ;
9. ajoute la nouvelle route ;
10. rescane tout le projet.

Exemple :

Le scan trouve :

```
https://www.comptoirdelor.be/nouvelle-page
```

Tu dois alors visiter cette page et la répliquer.

Tu ne dois pas simplement remplacer l'URL par une route locale vide.

Si l'URL trouvée est un asset (image, police, document), télécharge-le, déduplique-le, enregistre-le dans le manifest et remplace la référence par le chemin local.

## 26. BOUCLE RÉCURSIVE OBLIGATOIRE

Le processus doit être :

```
SCAN COMPLET DU PROJET LOCAL
        ↓
RECHERCHE DES RÉFÉRENCES À comptoirdelor.be
        ↓
RÉFÉRENCES TROUVÉES ?
        ↓
OUI
        ↓
IDENTIFIER LES PAGES MANQUANTES
        ↓
VISITER LES PAGES SOURCE
        ↓
RÉPLIQUER LES PAGES
        ↓
TÉLÉCHARGER LES ASSETS
        ↓
DÉDUPLIQUER
        ↓
LOCALISER LES LIENS
        ↓
RESCAN COMPLET
        ↓
RÉFÉRENCES ENCORE TROUVÉES ?
        ↓
OUI → RECOMMENCER
        ↓
NON
        ↓
AUDIT FINAL
```

Tu dois répéter cette boucle jusqu'à ce qu'un scan complet ne trouve plus aucune référence interne au site source.

Le scan doit couvrir TROIS niveaux :

1. **Code et données du projet** : `app/`, `components/`, `features/`, `services/`, `lib/`, `content/`, `config/`, `styles/`, `public/` (y compris le contenu textuel des SVG, JSON, CSS et manifests), fichiers de configuration.
2. **Sortie du build** : `.next/` (ou `out/`) — HTML généré, données JSON, bundles JavaScript, CSS compilé.
3. **Exécution réelle** : pendant les tests Playwright, intercepte toutes les requêtes réseau ; toute requête vers le domaine source fait échouer le test.

Variantes à rechercher, sans tenir compte de la casse :

- `https://www.comptoirdelor.be`
- `http://www.comptoirdelor.be`
- `//www.comptoirdelor.be`
- `www.comptoirdelor.be`
- `comptoirdelor.be`
- tout sous-domaine `*.comptoirdelor.be` (médias, CDN…)
- formes encodées ou échappées : `https%3A%2F%2Fwww.comptoirdelor.be`, `https:\/\/www.comptoirdelor.be`, entités HTML.

Seuls peuvent légitimement contenir le domaine source : `registry/`, `.source-snapshots/`, `docs/` et la configuration de crawl dans `scripts/`. Ces dossiers ne doivent JAMAIS être importés par l'application ni inclus dans le build.

Les adresses email du domaine source (liens `mailto:`) sont des données d'identité : elles vivent uniquement dans `config/site.ts`, sont listées dans `docs/external-links-whitelist.md` comme « à remplacer avant production », et aucun formulaire ne doit y envoyer de données.

Le script `audit:refs` automatise ce scan et échoue (code de sortie ≠ 0) dès qu'une référence non justifiée est trouvée.

## 27. IMPORTANT — NE PAS ARRÊTER APRÈS UNE SEULE PASSE

Le processus récursif n'est PAS une option.

Tu dois faire autant de passes que nécessaire.

Exemple :

```
PASS 1 : 20 références trouvées
PASS 2 : 7 références trouvées
PASS 3 : 2 références trouvées
PASS 4 : 0 référence trouvée
```

Seulement dans ce dernier cas, la localisation des liens peut être considérée comme terminée.

Effectue ensuite une passe de confirmation supplémentaire sur les trois niveaux (code, build, exécution) : elle doit elle aussi retourner zéro.

## 28. LIENS EXTERNES

Attention à ne pas supprimer les liens externes légitimes.

Exemples :

- Instagram ;
- Facebook ;
- LinkedIn ;
- Google Maps ;
- services externes ;
- etc.

Le but est de supprimer les dépendances accidentelles au domaine source, pas de supprimer tous les liens externes.

Conserve les liens externes qui font réellement partie du site.

Liste chaque domaine externe conservé dans `docs/external-links-whitelist.md` avec sa justification.

Les liens externes ouverts dans un nouvel onglet portent `rel="noopener noreferrer"`. Vérifie qu'aucun lien externe conservé n'est mort (réponse en erreur) ; signale ceux qui le sont déjà sur la source.

---

# PARTIE F — ARCHITECTURE, FORMULAIRES ET WORKFLOWS

## 29. ARCHITECTURE DES COMPOSANTS

Crée une architecture propre avec des composants réutilisables.

Par exemple :

```
components/
  Header
  Footer
  Button
  Container
  Hero
  Card
  Navigation
  MobileMenu
  Section
  CookieBanner
  etc.
```

Mais attention :

Ne force pas deux composants à partager le même composant si leurs comportements ou leurs styles diffèrent.

La fidélité visuelle est prioritaire sur l'abstraction excessive.

Les composants reçoivent leurs données par props typées et ne connaissent ni WordPress, ni les mocks, ni les API : ils consomment des types du domaine (section 34.4).

## 30. ROUTING

Chaque page source doit avoir une route locale correspondante.

Exemple :

```
Source : https://www.comptoirdelor.be/about
Local  : /about

Source : https://www.comptoirdelor.be/contact
Local  : /contact
```

Et ainsi de suite.

Les routes doivent être testées individuellement.

Règles complémentaires :

- les contenus de même type (articles, produits, catégories…) utilisent des routes dynamiques (`[slug]`) alimentées par la couche de données, pas une page codée à la main par contenu ;
- les versions linguistiques éventuelles suivent la structure d'URL du site source ;
- une page 404 fidèle à celle du site source existe ;
- les redirections observées sur la source sont configurées localement ;
- chaque route est accessible par URL directe, après rafraîchissement, et depuis la navigation.

## 31. FORMULAIRES ET INTERACTIONS

Analyse les formulaires présents sur le site.

Reproduis :

- champs ;
- labels ;
- placeholders ;
- validations visuelles ;
- messages ;
- boutons ;
- états disabled ;
- états loading ;
- erreurs ;
- succès ;
- comportement responsive.

Si un backend réel est nécessaire mais n'est pas disponible, reproduis au minimum fidèlement le comportement frontend sans inventer une API inexistante (voir section 32.5 pour la couche backend locale).

Règles techniques :

- un schéma de validation unique (zod) partagé entre le client et le serveur ; la validation côté serveur est obligatoire, la validation côté client ne suffit jamais ;
- messages de validation identiques à ceux du site source lorsqu'ils sont observables ;
- protection contre la double soumission (bouton désactivé pendant l'envoi + garde côté service) ;
- anti-spam discret sans impact visuel (champ piège, limitation de débit côté serveur) ;
- erreurs accessibles : `aria-invalid`, `aria-describedby`, focus déplacé sur le premier champ en erreur ;
- les données saisies ne sont jamais perdues lors d'une erreur de validation ou d'une erreur réseau ;
- aucun envoi vers le site source ou ses prestataires (section 2).

## 32. WORKFLOWS COMMERCIAUX — VENTE, ACHAT ET TRANSACTION

CETTE SECTION EST CRITIQUE.

Le projet ne doit pas être considéré comme terminé simplement parce que les pages sont visuellement identiques.

Tous les workflows commerciaux réellement présents sur le site source doivent fonctionner de bout en bout dans le projet local.

Cela comprend notamment, SI ces fonctionnalités existent sur le site source :

- parcours d'achat ;
- parcours de vente ;
- demande de rachat ;
- estimation ou calcul de prix ;
- sélection d'un produit ;
- ajout au panier ;
- modification d'une quantité ;
- suppression d'un article ;
- calcul des sous-totaux ;
- frais éventuels ;
- total ;
- formulaire de commande ;
- informations client ;
- coordonnées ;
- adresse ;
- choix de livraison ;
- choix de retrait ;
- choix de paiement ;
- prise de rendez-vous ;
- confirmation ;
- récapitulatif ;
- validation ;
- messages de succès ;
- messages d'erreur ;
- emails ou confirmations lorsque leur existence est observable ;
- redirections après validation ;
- états de chargement ;
- états disabled ;
- reprise après erreur.

IMPORTANT :

Tu dois d'abord observer précisément comment le site source fonctionne (sans jamais soumettre de données réelles, section 2).

Ne suppose pas qu'un workflow existe simplement parce qu'il est courant dans un site e-commerce.

Si un workflow existe sur le site source, reproduis son comportement et son enchaînement.

Le parcours doit fonctionner de manière cohérente :

```
DÉBUT
↓
SÉLECTION
↓
SAISIE DES INFORMATIONS
↓
VALIDATION
↓
CALCUL / RÉCAPITULATIF
↓
CONFIRMATION
↓
SUCCÈS OU ERREUR
↓
ÉTAT FINAL
```

Aucune étape ne doit être visuellement présente mais inutilisable.

### 32.1 Tests des workflows

Pour CHAQUE workflow commercial découvert, réalise un test complet.

Exemples :

**TEST ACHAT :**

- choisir un produit ;
- sélectionner les options disponibles ;
- ajouter au panier ;
- modifier la quantité ;
- vérifier le calcul ;
- passer à l'étape suivante ;
- remplir les informations ;
- vérifier les validations ;
- confirmer ;
- vérifier l'état final.

**TEST VENTE / RACHAT :**

- choisir le type de produit ou service ;
- renseigner les informations demandées ;
- vérifier les calculs ;
- vérifier les validations ;
- soumettre ;
- vérifier le message final ;
- vérifier les erreurs éventuelles.

**TEST ERREUR :**

- champ obligatoire vide ;
- valeur invalide ;
- quantité invalide ;
- données incorrectes ;
- étape interrompue ;
- erreur réseau simulée lorsque pertinent.

Chaque état doit être correctement géré.

### 32.2 Aucun workflow cassé

Il est interdit de livrer :

- un bouton qui ne fait rien ;
- un formulaire qui ne peut pas être envoyé ;
- un checkout qui bloque ;
- un panier qui perd ses données sans raison ;
- un total incorrect ;
- une validation absente ;
- une étape inaccessible ;
- une redirection cassée ;
- un état loading qui reste bloqué ;
- un message de succès qui apparaît alors que l'action a échoué ;
- une erreur silencieuse ;
- une route de transaction inexistante.

Si le backend source n'est pas publiquement accessible, ne fabrique pas de faux système de paiement ou de fausse transaction réelle.

Dans ce cas :

1. reproduis fidèlement le workflow frontend observable ;
2. crée une couche de service/API propre ;
3. isole les appels backend ;
4. utilise des données mockées uniquement pour permettre les tests locaux ;
5. documente clairement les points qui devront être connectés à WordPress ou au backend réel.

Le frontend ne doit toutefois jamais donner l'impression qu'une vraie transaction externe a été effectuée si elle ne l'a pas été.

### 32.3 Persistance et états

Lorsque le comportement source le justifie, vérifie :

- persistance du panier ;
- persistance des données nécessaires entre les étapes ;
- rafraîchissement de page ;
- navigation précédent/suivant ;
- retour sur une étape précédente ;
- abandon du workflow ;
- reprise du workflow ;
- état vide ;
- état loading ;
- état succès ;
- état erreur.

Tout état important doit être explicitement prévu.

Modélise chaque workflow comme une machine à états explicite (étapes, transitions autorisées, gardes) plutôt que comme une série de booléens dispersés : aucune étape ne doit être atteignable sans que les précédentes soient valides, et un accès direct par URL à une étape avancée doit rediriger proprement vers la bonne étape.

### 32.4 Workflows WordPress Headless

Prépare les workflows afin qu'ils puissent ultérieurement être branchés à WordPress Headless et/ou à une API métier.

Sépare clairement :

```
UI
→ services frontend
→ API / couche de données
→ WordPress / backend
```

Ne mets pas les appels API directement dans tous les composants UI.

Prévois une architecture permettant de remplacer facilement les mocks par les vrais endpoints.

Exemple conceptuel :

```
/services
/api
/lib
/hooks
/types
```

Les données dynamiques doivent être typées lorsque TypeScript est utilisé.

### 32.5 Backend local

Si une fonctionnalité nécessite un backend pour fonctionner correctement, mets en place l'architecture backend nécessaire au lieu de laisser une fonctionnalité cassée ou fictive.

Lorsque le backend source n'est pas accessible, utilise une architecture locale propre et clairement séparée afin de permettre son remplacement ultérieur par WordPress ou une API réelle :

- endpoints locaux via Route Handlers (`app/api/...`) ou Server Actions, qui ne contiennent aucune logique métier : ils valident l'entrée puis appellent les services ;
- validation côté serveur avec les mêmes schémas zod que le client ;
- persistance de développement derrière une interface de dépôt (repository) : fichier JSON ou SQLite local, jamais de données réelles commitées ;
- emails derrière une interface `MailProvider` : en local, écriture dans un dossier `.mail-outbox/` ou capture par un outil local (type Mailpit) ; aucun email réel envoyé ;
- paiement derrière une interface `PaymentProvider` : uniquement un `MockPaymentProvider` capable de simuler succès, échec, annulation et attente ; aucune intégration de paiement réel ; si la source utilise un prestataire identifiable, documente le point d'intégration ;
- sélection des implémentations par variables d'environnement (par exemple `CONTENT_SOURCE=local|wp-rest|wpgraphql`, `PAYMENT_PROVIDER=mock`, `MAIL_PROVIDER=outbox`), toutes documentées dans `.env.example` ;
- en mode mock, les confirmations indiquent clairement qu'il s'agit d'une simulation (par exemple référence préfixée `DEMO-` et mention discrète), afin de ne jamais laisser croire à une transaction réelle.

### 32.6 Spécificités métier — métaux précieux

Comptoir de l'Or opère a priori dans le commerce de métaux précieux. Vérifie sur le site ce qui existe RÉELLEMENT. Pour tout ce qui existe :

- **Cours des métaux** : identifie comment les cours sont affichés (valeurs, unités, devise, fréquence et date de mise à jour). Implémente une interface `PriceProvider` avec un `MockPriceProvider` à valeurs fixes (tests déterministes) et un emplacement prévu pour un fournisseur réel, dont la clé reste exclusivement côté serveur. Gère l'indisponibilité du fournisseur selon le comportement observé (état d'erreur ou dernier cours connu, avec sa date).
- **Formules de calcul** : reproduis EXACTEMENT la formule observable (par exemple poids × titre × cours × coefficient éventuel). Si le site utilise des titres ou carats, reprends ses propres correspondances (par exemple 18 carats = 750 ‰) telles qu'affichées. Si une formule n'est pas observable, ne l'invente pas : isole-la dans une fonction configurable, marque-la « à confirmer » dans `docs/KNOWN-LIMITATIONS.md`.
- **Arithmétique monétaire** : jamais de nombres flottants pour les montants. Utilise des entiers (centimes) ou une bibliothèque décimale ; applique la règle d'arrondi observée et documente-la.
- **Formats** : reproduis exactement le format des prix, poids et dates du site source (séparateurs, position du symbole €, décimales, unités grammes / onces).
- **Frais, taxes, minimums, plafonds** : reproduis uniquement les règles visibles sur le site ; n'en invente aucune.
- **Vérification d'identité** : si le parcours source demande des justificatifs (pièce d'identité, etc.), reproduis l'étape côté interface, mais en mode local ne conserve aucun fichier et n'expose aucune donnée ; documente l'intégration future.
- **Tests unitaires exhaustifs des calculs** : valeurs nominales, zéro, décimales, très grandes quantités, valeurs négatives ou non numériques rejetées, arrondis, changement de cours pendant un parcours.

### 32.7 Documentation des workflows

Pour chaque workflow, documente dans `docs/workflows.md` : étapes, états, transitions, règles de validation, calculs, données échangées, endpoints locaux, points de branchement WordPress/API réels, et scénarios de test associés.

---

# PARTIE G — SEO ET WORDPRESS HEADLESS

## 33. SEO ET MÉTADONNÉES

Analyse et reproduis lorsque pertinent :

- title ;
- meta description ;
- canonical ;
- Open Graph ;
- Twitter Card ;
- favicon ;
- robots ;
- données structurées ;
- metadata spécifiques aux pages ;
- `hreflang` si le site est multilingue ;
- structure des titres (un seul `h1` par page si c'est le cas sur la source, hiérarchie `h2`/`h3`).

Les références au domaine source doivent être adaptées au domaine local.

Règles complémentaires :

- l'URL du site provient d'une variable d'environnement (`SITE_URL` ou équivalent) : canonical, Open Graph, sitemap et données structurées en dépendent ;
- génère localement `sitemap.xml` et `robots.txt` à partir des routes ;
- les données structurées JSON-LD (organisation, commerce local, produits, fil d'Ariane…) reprennent celles de la source avec l'identité issue de `config/site.ts` ;
- hors production : `noindex, nofollow` obligatoire (section 2) ;
- conserve la structure d'URL de la source afin de préserver le référencement lors d'une future migration.

## 34. WORDPRESS HEADLESS

Une fois la réplication frontend terminée, prépare une architecture compatible WordPress Headless.

Prévois une séparation claire entre :

```
FRONTEND
et
CMS / DATA
```

Le frontend doit pouvoir être connecté ultérieurement à :

- WordPress REST API ;
- ou WPGraphQL.

Prépare des fonctions ou services propres pour récupérer :

- pages ;
- posts ;
- médias ;
- menus ;
- catégories ;
- contenus personnalisés ;
- produits lorsque le site source en possède ;
- données de catalogue ;
- données de commande lorsque l'architecture retenue le nécessite ;
- données nécessaires aux workflows d'achat/vente ;
- réglages globaux du site.

### 34.1 Template WordPress Headless réel

Le résultat ne doit pas être une simple copie statique du site.

Construis le frontend comme un véritable template WordPress Headless :

- composants réutilisables ;
- templates de pages ;
- templates de contenus ;
- layouts ;
- composants de navigation ;
- composants de formulaires ;
- composants commerciaux ;
- couche de données séparée ;
- types pour les données dynamiques ;
- services/API séparés de l'UI.

Le contenu actuellement répliqué localement peut servir de données de référence pendant le développement, mais l'architecture doit permettre de remplacer ces données par WordPress sans refaire le frontend.

### 34.2 Données dynamiques et fidélité

Lorsqu'une donnée devient dynamique, son rendu doit rester visuellement identique au site source.

La connexion future à WordPress ne doit pas casser :

- layout ;
- responsive ;
- typographie ;
- images ;
- composants ;
- formulaires ;
- workflows ;
- navigation ;
- SEO.

Prévois les états :

- loading ;
- empty ;
- error ;
- success ;
- données absentes ;
- données partielles.

Mais ne rends pas artificiellement ces états visibles lorsque le site source ne les présente pas.

### 34.3 Compatibilité CMS

Le frontend doit être conçu de manière à permettre au CMS de modifier les contenus sans nécessiter une modification manuelle du code pour chaque nouvelle page ou nouveau contenu, lorsque la structure du site source le permet.

Évite donc de coder en dur dans les composants toutes les données qui devraient naturellement venir du CMS.

Mais ne transforme pas non plus en données dynamiques des éléments purement structurels qui doivent rester fixes.

Et ne détruis pas la fidélité du frontend pour rendre tout dynamique prématurément.

### 34.4 Couche de données concrète

Implémente une interface de source de contenu unique, par exemple :

```ts
interface ContentSource {
  getPage(slug: string, lang?: string): Promise<Page | null>;
  getPosts(params: PostQuery): Promise<Paginated<Post>>;
  getPost(slug: string, lang?: string): Promise<Post | null>;
  getMenu(location: string, lang?: string): Promise<Menu>;
  getSiteSettings(lang?: string): Promise<SiteSettings>;
  getProducts?(params: ProductQuery): Promise<Paginated<Product>>;
  getProduct?(slug: string): Promise<Product | null>;
}
```

- `LocalContentSource` : lit les données de référence de `content/` ; utilisée en développement et dans les tests ;
- `WordPressRestSource` et/ou `WpGraphQLSource` : implémentations prêtes, typées, avec gestion des erreurs, timeouts et cache ;
- sélection par variable d'environnement (`CONTENT_SOURCE`) ;
- des mappers convertissent les réponses WordPress en types du domaine : les composants ne consomment JAMAIS la forme brute de WordPress ;
- toute donnée externe est validée (zod) à la frontière : une réponse inattendue produit un état d'erreur maîtrisé, jamais un crash ;
- l'URL WordPress et les éventuels jetons proviennent de variables d'environnement ; les jetons restent exclusivement côté serveur.

### 34.5 Correspondance WordPress

Rédige `docs/wordpress-mapping.md`. Pour chaque template et chaque section de page :

- type de contenu WordPress (page, article, type de contenu personnalisé) ;
- taxonomies ;
- champs personnalisés nécessaires (ACF ou équivalent) : nom, type, obligatoire ou non, valeur d'exemple issue du site source ;
- sections flexibles ou blocs (Gutenberg / blocs ACF) pour les pages composées de sections variables ;
- emplacements de menus ;
- page d'options pour les réglages globaux (identité, coordonnées, réseaux sociaux, footer, bandeaux) ;
- tailles d'images nécessaires ;
- e-commerce si applicable (WooCommerce via Store API ou WPGraphQL, ou API métier dédiée) ;
- multilingue si applicable (extension de traduction, champ de langue, correspondance des URL).

Les extensions WordPress mentionnées sont des recommandations documentées, pas des dépendances obligatoires.

### 34.6 Rendu du contenu provenant du CMS

- Tout HTML provenant du CMS est assaini (liste blanche de balises et attributs) avant rendu.
- Les liens internes contenus dans le HTML du CMS sont convertis en navigation locale.
- Les images du CMS passent par le composant d'image du framework ; les domaines autorisés sont configurés par variable d'environnement, jamais codés en dur.
- Chaque bloc ou section du CMS correspond à un composant existant, sans perte de fidélité.

### 34.7 Revalidation et prévisualisation

- Régénération incrémentale (ISR) ou durée de revalidation adaptée à chaque type de contenu.
- Endpoint de revalidation à la demande, protégé par un secret, appelable par un webhook WordPress.
- Mode prévisualisation (Draft Mode) pour afficher les brouillons WordPress.
- Comportement de repli propre si WordPress est indisponible au moment de la revalidation.

---

# PARTIE H — QUALITÉ PRODUIT

## 35. QUALITÉ PRODUIT — EXPÉRIENCE UTILISATEUR

Le résultat final doit être traité comme un véritable produit web, pas comme une simple maquette.

Vérifie systématiquement :

- parcours utilisateur clair ;
- boutons compréhensibles ;
- feedback après chaque action ;
- états loading ;
- états empty ;
- états error ;
- états success ;
- formulaires utilisables ;
- navigation cohérente ;
- retour arrière fonctionnel ;
- liens sans destination cassée ;
- absence de contenu qui déborde ;
- absence de texte coupé ;
- absence de boutons impossibles à atteindre ;
- absence d'éléments superposés incorrectement.

### 35.1 Accessibilité

Lorsque cela est compatible avec la fidélité au site source, vérifie :

- navigation clavier ;
- focus visible ;
- labels de formulaires ;
- `aria-label` lorsque nécessaire ;
- boutons réellement accessibles ;
- contraste suffisant ;
- textes alternatifs des images pertinentes ;
- structure sémantique ;
- éléments interactifs utilisables au clavier ;
- piège de focus dans les modales et le menu mobile, restitution du focus à la fermeture ;
- attribut `lang` correct sur chaque page.

Objectif mesurable : zéro violation « critical » ou « serious » détectée par axe-core, sauf écart imposé par la fidélité et documenté dans `docs/KNOWN-LIMITATIONS.md`.

Ne dégrade pas la fidélité visuelle pour ajouter une abstraction inutile.

### 35.2 Performance

Optimise le projet sans modifier le rendu attendu.

Vérifie notamment :

- poids des images ;
- formats modernes lorsque compatibles ;
- lazy loading ;
- chargement des fonts ;
- bundles ;
- JavaScript inutile ;
- CSS inutilisé ;
- assets dupliqués ;
- requêtes inutiles ;
- images trop lourdes ;
- chargement initial.

Indicateurs à mesurer et à consigner dans `docs/TEST-REPORT.md` (sur mobile et desktop) : LCP, CLS, INP, poids total de la page, poids JavaScript. Cibles indicatives : CLS < 0,1 et LCP < 2,5 s sur les pages principales. Ces cibles ne justifient jamais une modification visible du rendu.

N'effectue aucune optimisation qui modifie visiblement ou fonctionnellement le comportement du site source.

### 35.3 Sécurité frontend

Vérifie notamment :

- aucune clé secrète dans le frontend ;
- aucune donnée sensible exposée inutilement ;
- validation des entrées ;
- gestion prudente des URLs ;
- absence de code injecté inutilement ;
- gestion correcte des erreurs API ;
- aucune confiance aveugle dans les données utilisateur.

Les secrets et credentials ne doivent jamais être intégrés dans le code frontend.

Règles complémentaires :

- aucune variable exposée au navigateur (préfixe public du framework) ne contient de secret ;
- en-têtes de sécurité configurés : Content-Security-Policy adaptée aux services réellement utilisés, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, protection contre l'intégration en iframe ;
- aucun rendu de HTML non assaini ;
- audit des dépendances (`npm audit` / `pnpm audit`) : aucune vulnérabilité critique non traitée ;
- aucune identité, clé ou donnée du site source réutilisée (section 23).

### 35.4 Test de non-régression

Après chaque modification importante, reteste les pages et workflows déjà fonctionnels.

Une correction sur une page ne doit pas casser :

- header ;
- footer ;
- navigation ;
- responsive ;
- routes ;
- formulaires ;
- panier ;
- achat ;
- vente ;
- autres workflows ;
- assets.

Avant la livraison, effectue une passe globale de non-régression.

### 35.5 Responsive fonctionnel

Le responsive ne concerne pas uniquement la position des éléments.

Un workflow doit rester utilisable sur :

- desktop ;
- laptop ;
- tablette ;
- mobile.

Teste donc les formulaires, boutons, menus, paniers, étapes d'achat/vente et messages à différentes tailles d'écran.

Un bouton visible mais inaccessible sur mobile constitue une anomalie.

---

# PARTIE I — TESTS, AUDITS ET BUILD

## 36. TEST VISUEL

Après chaque groupe de pages :

1. lance le projet ;
2. ouvre la page locale ;
3. compare avec la page source ;
4. identifie les différences ;
5. corrige ;
6. reteste.

Compare :

- dimensions ;
- espacements ;
- couleurs ;
- typographie ;
- images ;
- alignements ;
- bordures ;
- ombres ;
- radius ;
- animations ;
- responsive.

Si possible, utilise des captures d'écran pour comparer visuellement le rendu local au rendu source.

Automatise cette comparaison (`test:visual`) :

- captures de la source et du local au même viewport, avec les polices chargées et les animations figées ;
- masquage des zones légitimement variables (cours des métaux, dates, carrousels automatiques, widgets tiers) ;
- calcul de différence pixel par pixel, avec images de différence enregistrées dans `tests/visual/__diffs__/` ;
- seuil de tolérance faible et documenté (par exemple ≤ 1 % de pixels différents par page) ;
- toute différence au-delà du seuil est analysée puis corrigée, ou justifiée dans `docs/KNOWN-LIMITATIONS.md` ;
- comparaison effectuée au minimum à 1440px, 1024px, 768px et 390px pour chaque page, et à toutes les largeurs de la section 18 pour les pages principales.

## 37. TEST DES ROUTES

Pour chaque route :

- page accessible ;
- pas d'erreur 404 ;
- pas d'erreur console critique ;
- assets chargés ;
- images visibles ;
- fonts chargées ;
- navigation fonctionnelle ;
- responsive correct.

## 38. TEST DES ASSETS

Vérifie :

- aucune image cassée ;
- aucun logo manquant ;
- aucun SVG cassé ;
- aucune font manquante ;
- aucune image source inutilement distante ;
- aucun background cassé ;
- aucun asset important oublié.

Automatise la vérification : chaque image rendue doit avoir une largeur naturelle supérieure à zéro (`naturalWidth > 0`), chaque police déclarée doit être effectivement chargée (`document.fonts`), aucune requête d'asset local ne doit répondre en erreur.

## 39. AUDIT GLOBAL DES URL

Avant la livraison finale, effectue plusieurs recherches globales.

Recherche :

```
https://www.comptoirdelor.be
http://www.comptoirdelor.be
//www.comptoirdelor.be
www.comptoirdelor.be
comptoirdelor.be
```

ainsi que les sous-domaines et les formes encodées ou échappées listées en section 26, sur les trois niveaux : code, build et exécution.

Puis inspecte chaque résultat.

Une référence interne accidentelle signifie que la mission n'est pas terminée.

## 40. AUDIT DES IMAGES

Recherche toutes les références d'images distantes.

Inspecte notamment :

- `<img>` ;
- `src=` ;
- `srcset=` ;
- `background-image` ;
- `url()` ;
- `poster=` ;
- `<picture>` ;
- `<source>`.

Détermine si chaque image doit être :

- locale ;
- externe volontairement ;
- téléchargée ;
- remplacée.

## 41. AUDIT DES ASSETS

Vérifie :

- doublons ;
- fichiers inutilisés ;
- fichiers manquants ;
- assets externes ;
- images oubliées ;
- fonts oubliées ;
- SVG oubliés ;
- vidéos oubliées.

Supprime les doublons et fichiers inutiles lorsque cela ne casse rien.

Vérifie la cohérence entre `registry/assets-manifest.json` et le contenu réel de `public/` : aucun fichier non référencé, aucune entrée sans fichier.

## 42. AUDIT DU CODE

Vérifie :

- TypeScript ;
- imports ;
- routes ;
- composants ;
- CSS ;
- build ;
- console ;
- warnings ;
- erreurs runtime ;
- erreurs réseau.

Le projet doit être propre.

Il ne doit rester dans le code livré :

- aucun `TODO` / `FIXME` non documenté dans `docs/KNOWN-LIMITATIONS.md` ;
- aucun `console.log` de débogage ;
- aucun `any` non justifié ;
- aucun `@ts-ignore` / `@ts-expect-error` non justifié ;
- aucun code mort, aucun import inutilisé, aucune dépendance inutilisée ;
- aucun contenu de remplissage (Lorem Ipsum, « placeholder », « test »).

## 43. BUILD FINAL

À la fin :

1. installe les dépendances nécessaires ;
2. lance le lint si disponible ;
3. lance le type-check si disponible ;
4. lance le build production ;
5. corrige les erreurs ;
6. relance le build ;
7. démarre le projet en production ;
8. teste les routes principales.

Le projet ne doit pas être livré avec un build cassé.

Le build doit être réalisé à partir d'une installation propre (suppression des dépendances et caches puis réinstallation) afin de garantir sa reproductibilité.

## 44. RAPPORT DE PROGRESSION

Maintiens un état de progression dans `PROGRESS.md`.

Exemple :

```
Pages découvertes : 30
Pages répliquées : 27
Pages restantes : 3

Assets découverts : 500
Assets téléchargés : 480
Doublons détectés : 90
Doublons supprimés : 90

Références au domaine source : 18
Références localisées : 18

Passes récursives : 3

Références restantes : 2
```

Puis :

```
Passes récursives : 4
Références restantes : 0
```

Ajoute également :

```
Workflows identifiés : N
Workflows implémentés : N
Workflows testés de bout en bout : N

Tests exécutés : N   réussis : N   échoués : N   ignorés : 0

Bugs ouverts : N
Bugs corrigés : N

Phase en cours : …
Prochaine action : …
```

## 45. TEST FINAL DE BOUT EN BOUT — OBLIGATOIRE

CETTE ÉTAPE EST OBLIGATOIRE ET CONSTITUE UNE CONDITION DE LIVRAISON.

Une fois l'intégralité du projet développée, répliquée et auditée, tu dois effectuer une campagne complète de tests de bout en bout.

NE TE CONTENTE PAS DE VÉRIFIER QUE LES PAGES S'AFFICHENT.

Tu dois réellement utiliser le site comme un utilisateur final et vérifier que chaque fonctionnalité, chaque interaction et chaque workflow fonctionne correctement.

### 45.0 Outillage et matrice d'appareils

Automatise la campagne avec Playwright, sur le build de production (`build` puis `start`), pas sur le serveur de développement.

Configure au minimum ces projets Playwright, en utilisant les descripteurs d'appareils fournis par Playwright (viewport, `deviceScaleFactor`, `isMobile`, `hasTouch`, user-agent) :

| Catégorie | Appareils / navigateurs |
|---|---|
| PC / Desktop | Chromium, Firefox et WebKit (Safari) en 1440px, 1280px et 1024px |
| Tablette | iPad Mini, iPad Pro 11, Galaxy Tab S4 — en portrait ET en paysage |
| Téléphone | iPhone SE, iPhone 13/14, iPhone 14 Pro Max, Pixel 7, Galaxy S9+ — en portrait, et en paysage pour les workflows |

WebKit est indispensable : Safari sur iPhone et iPad a des comportements spécifiques (hauteur `100vh`, éléments `position: fixed`, verrouillage du défilement, zoom automatique sur les champs, champs date et select natifs).

Complète les tests automatisés par des vérifications ciblées en navigation réelle pilotée (captures et parcours manuels scriptés) pour tout ce qui ne peut pas être assuré automatiquement.

### 45.1 Test sur des appareils et tailles d'écran

Teste l'intégralité du projet sur au minimum :

**DESKTOP :**

- 1440px ;
- 1280px ;
- 1024px.

**TABLETTE :**

- 768px ;
- 820px ;
- 834px.

**MOBILE :**

- 430px ;
- 414px ;
- 390px ;
- 375px.

Lorsque l'environnement de test le permet, utilise également les modes d'émulation des navigateurs pour reproduire de vrais appareils mobiles et tablettes (section 45.0).

Le comportement doit être vérifié sur :

- desktop ;
- laptop ;
- tablette ;
- téléphone mobile.

### 45.2 Test visuel multi-device

Pour chaque page importante, vérifie :

- absence de débordement horizontal ;
- absence de contenu coupé ;
- absence de texte qui sort de son conteneur ;
- absence d'éléments superposés incorrectement ;
- absence d'images déformées ;
- absence de boutons hors écran ;
- absence de menus impossibles à ouvrir ;
- absence de sections cassées ;
- absence de marges ou espacements incohérents ;
- absence de problèmes de hauteur ;
- absence de problèmes de largeur ;
- absence de scroll horizontal accidentel ;
- absence de problèmes liés au viewport.

Automatise le contrôle du débordement horizontal sur chaque route et chaque appareil : `document.documentElement.scrollWidth` ne doit jamais dépasser `window.innerWidth`.

Compare également le rendu avec le site source lorsque cela est possible (section 36).

### 45.3 Test de toutes les interactions

Clique et teste réellement tous les éléments interactifs importants.

Cela comprend notamment :

- boutons ;
- liens ;
- menus ;
- sous-menus ;
- dropdowns ;
- hamburger menu ;
- accordéons ;
- tabs ;
- sliders ;
- carrousels ;
- modales ;
- formulaires ;
- champs ;
- checkbox ;
- radio buttons ;
- sélecteurs ;
- filtres ;
- recherche ;
- pagination ;
- CTA ;
- panier ;
- étapes d'achat ;
- étapes de vente ;
- étapes de commande ;
- boutons précédent/suivant ;
- fermeture de modales ;
- retour arrière ;
- redirections ;
- ancres ;
- éléments sticky ;
- interactions au scroll ;
- interactions au hover lorsque pertinentes ;
- bannière de cookies (accepter, refuser, personnaliser, persistance du choix) ;
- sélecteur de langue s'il existe ;
- liens `tel:` et `mailto:` (bon format, bonne cible).

Aucun élément interactif ne doit être présent uniquement pour l'apparence.

Chaque élément doit avoir le comportement attendu.

### 45.4 Test de tous les workflows de bout en bout

Pour chaque workflow fonctionnel découvert sur le site source, effectue un véritable parcours complet.

Exemple :

```
OUVERTURE DE LA PAGE
↓
ACTION UTILISATEUR
↓
SAISIE
↓
VALIDATION
↓
ÉTAPE SUIVANTE
↓
CALCUL
↓
RÉCAPITULATIF
↓
CONFIRMATION
↓
RÉSULTAT
↓
ÉTAT FINAL
```

Ne teste pas uniquement chaque étape séparément.

Teste également l'enchaînement COMPLET.

Un workflow n'est considéré comme fonctionnel que si l'utilisateur peut aller du début jusqu'à sa fin sans blocage.

Chaque workflow est testé de bout en bout sur au moins un appareil de chaque catégorie (desktop, tablette, téléphone) et sur les trois moteurs de navigateur (Chromium, Firefox, WebKit).

### 45.5 Test des formulaires

Pour CHAQUE formulaire, teste au minimum :

- CAS 1 — données valides ;
- CAS 2 — champ obligatoire vide ;
- CAS 3 — donnée invalide ;
- CAS 4 — format incorrect ;
- CAS 5 — soumission multiple ;
- CAS 6 — état loading ;
- CAS 7 — erreur ;
- CAS 8 — succès ;
- CAS 9 — retour à l'étape précédente lorsque pertinent ;
- CAS 10 — rafraîchissement de la page lorsque pertinent ;
- CAS 11 — valeurs limites (longueurs maximales, caractères spéciaux et accentués, espaces en début/fin, copier-coller) ;
- CAS 12 — tentative d'injection (balises HTML ou scripts saisis dans les champs) : elle doit être neutralisée et affichée comme du texte.

Vérifie que :

- les validations fonctionnent ;
- les messages sont cohérents ;
- les boutons changent correctement d'état ;
- les erreurs sont visibles ;
- le formulaire ne reste pas bloqué ;
- les données ne disparaissent pas sans raison ;
- une double soumission accidentelle est correctement gérée.

### 45.6 Test des workflows commerciaux

Pour chaque fonctionnalité commerciale réellement présente, effectue un test complet.

Exemples :

**ACHAT :**

- sélectionner un produit ;
- sélectionner les options ;
- ajouter au panier ;
- vérifier le panier ;
- modifier ;
- supprimer ;
- vérifier les totaux ;
- continuer ;
- remplir les informations ;
- valider ;
- vérifier le résultat final.

**VENTE / RACHAT :**

- démarrer le parcours ;
- sélectionner le produit/type ;
- renseigner les informations ;
- vérifier les calculs ;
- passer les étapes ;
- valider ;
- vérifier le résultat final.

**COMMANDE :**

- création ;
- modification ;
- validation ;
- confirmation ;
- état final.

Les montants affichés à chaque étape doivent être identiques aux résultats attendus calculés indépendamment par les tests (avec les cours fixes du `MockPriceProvider`).

Si le workflow réel dépend d'un backend externe inaccessible, teste la totalité de la partie frontend et la couche de service/mock correspondante.

Ne simule jamais faussement une transaction réelle.

### 45.7 Test de persistance

Lorsque nécessaire, vérifie également :

- rafraîchissement de page ;
- navigation précédent/suivant ;
- changement de route ;
- retour sur la page précédente ;
- abandon d'un workflow ;
- reprise d'un workflow ;
- persistance du panier ;
- persistance des informations nécessaires ;
- état vide ;
- état initial ;
- état après succès ;
- état après erreur ;
- ouverture du site dans un deuxième onglet ;
- données persistées corrompues ou d'un ancien format (le site doit se réinitialiser proprement, sans planter).

Aucune donnée ne doit disparaître de manière inattendue.

### 45.8 Test des routes

Teste chaque route locale connue individuellement.

Pour chaque route :

1. accès direct à l'URL ;
2. accès depuis la navigation ;
3. accès depuis un lien interne ;
4. retour arrière ;
5. navigation suivante ;
6. chargement direct après refresh ;
7. chargement sur mobile ;
8. chargement sur tablette ;
9. chargement sur desktop.

Vérifie :

- HTTP correct ;
- absence de 404 inattendue ;
- absence d'écran blanc ;
- absence d'erreur JavaScript critique ;
- assets chargés ;
- styles chargés ;
- fonts chargées ;
- navigation fonctionnelle.

Vérifie aussi qu'une URL inexistante affiche la page 404 fidèle avec le bon code HTTP, et que chaque redirection configurée aboutit à la bonne destination.

### 45.9 Test de la console et du réseau

Pendant les tests, inspecte également :

- console JavaScript ;
- erreurs React (dont erreurs d'hydratation) ;
- erreurs TypeScript ;
- erreurs réseau ;
- requêtes 404 ;
- assets introuvables ;
- erreurs API ;
- erreurs CORS ;
- warnings critiques ;
- erreurs de chargement des fonts ;
- erreurs d'images ;
- erreurs de routing.

Corrige toutes les erreurs critiques découvertes.

Une fonctionnalité ne doit pas être considérée comme fonctionnelle simplement parce qu'elle semble fonctionner visuellement si des erreurs critiques apparaissent dans la console.

Automatise cette surveillance : un mécanisme global dans les tests fait échouer le test en cas de :

- erreur de page non interceptée (`pageerror`) ;
- `console.error` (sauf liste d'exceptions documentée et justifiée) ;
- requête échouée ;
- réponse HTTP ≥ 400 sur une ressource locale ;
- toute requête vers le domaine source (section 26) ;
- toute requête vers un service tiers utilisant les identifiants du site source (section 23).

### 45.10 Test des assets

Pendant la campagne de tests, vérifie réellement que :

- toutes les images apparaissent ;
- les images responsive changent correctement lorsque nécessaire ;
- les SVG fonctionnent ;
- les fonts sont correctement chargées ;
- les backgrounds apparaissent ;
- les vidéos fonctionnent lorsque présentes ;
- aucun asset local ne retourne 404 ;
- aucun asset important ne dépend accidentellement du domaine source.

### 45.11 Test de non-régression final

Après avoir corrigé les problèmes découverts pendant les tests, recommence une campagne complète.

NE TE CONTENTE PAS DE RETESTER UNIQUEMENT LES ÉLÉMENTS CORRIGÉS.

Relance les tests des :

- routes ;
- pages ;
- navigation ;
- formulaires ;
- interactions ;
- workflows ;
- responsive ;
- panier ;
- achat ;
- vente ;
- commande ;
- assets ;
- états loading ;
- états erreur ;
- états succès.

Une correction ne doit jamais casser une fonctionnalité qui fonctionnait auparavant.

Chaque bug corrigé reçoit un test automatisé qui le reproduit, afin qu'il ne puisse pas revenir.

### 45.12 Spécificités tactiles et navigateurs mobiles

Sur tablette et téléphone, vérifie en plus :

- tout ce qui s'ouvre au survol sur desktop est utilisable au toucher (un menu qui ne fonctionne qu'au survol est une anomalie) ;
- le glissement tactile (swipe) des sliders et carrousels ;
- le clavier virtuel ne masque ni le champ en cours de saisie ni le bouton de validation ;
- pas de zoom automatique indésirable à la saisie sur iOS ;
- le défilement de la page est verrouillé quand le menu mobile ou une modale est ouvert, et restauré à la fermeture ;
- le changement d'orientation (portrait ↔ paysage) ne casse ni la mise en page ni l'état en cours (menu ouvert, étape de workflow, panier) ;
- les zones de sécurité des écrans à encoche sont respectées pour les éléments fixes ;
- les éléments `sticky` / `fixed` restent correctement positionnés pendant le défilement et l'affichage du clavier ;
- les cibles tactiles sont suffisamment grandes (44 × 44 px recommandé) lorsque compatible avec la fidélité.

### 45.13 Conditions dégradées

Teste également :

- réseau lent (profil type « 3G lente ») : états loading visibles, aucune interface bloquée ;
- perte de réseau pendant un workflow : message d'erreur clair, données saisies conservées, reprise possible au retour du réseau ;
- navigation au clavier uniquement sur les parcours principaux et les workflows ;
- zoom du navigateur à 200 % : contenu lisible, aucune fonctionnalité perdue ;
- JavaScript lent à charger : aucun bouton cliquable qui ne fait rien avant l'hydratation.

### 45.14 Test final « utilisateur réel »

Effectue enfin un parcours simulant l'utilisation réelle du site.

Ne teste pas uniquement les composants isolément.

Utilise le site comme un véritable utilisateur :

1. arriver sur la homepage ;
2. naviguer dans le header ;
3. consulter plusieurs pages ;
4. utiliser les CTA ;
5. utiliser les formulaires ;
6. effectuer les workflows disponibles ;
7. revenir en arrière ;
8. changer de page ;
9. utiliser le menu mobile ;
10. effectuer les mêmes actions sur tablette ;
11. effectuer les mêmes actions sur mobile ;
12. vérifier le résultat final.

Le parcours doit rester cohérent du début à la fin.

### 45.15 Critère zéro bug

Le projet ne doit pas être considéré comme terminé si l'un des problèmes suivants est découvert :

- bouton qui ne fonctionne pas ;
- lien cassé ;
- formulaire inutilisable ;
- route inaccessible ;
- image cassée ;
- font manquante ;
- erreur JavaScript critique ;
- erreur réseau critique ;
- workflow bloqué ;
- calcul incorrect ;
- validation incorrecte ;
- état loading bloqué ;
- état erreur absent ;
- état succès incorrect ;
- contenu qui déborde ;
- menu mobile cassé ;
- problème tablette ;
- problème mobile ;
- problème desktop ;
- redirection incorrecte ;
- panier incohérent ;
- données perdues sans raison ;
- interaction qui fonctionne uniquement sur desktop ;
- interaction qui fonctionne uniquement sur mobile ;
- interaction qui fonctionne uniquement dans un seul navigateur ;
- fonctionnalité visible mais non fonctionnelle.

Toute anomalie découverte doit être corrigée puis retestée.

### 45.16 Validation finale

La validation finale doit être :

```
PAGE PAR PAGE
+
ROUTE PAR ROUTE
+
FONCTIONNALITÉ PAR FONCTIONNALITÉ
+
WORKFLOW PAR WORKFLOW
+
DESKTOP
+
TABLETTE
+
MOBILE
+
CHROMIUM / FIREFOX / WEBKIT
+
NON-RÉGRESSION
```

Tu dois pouvoir confirmer que le projet fonctionne de bout en bout et qu'aucun comportement critique ou workflow important ne présente de bug connu.

Ne déclare jamais le projet terminé simplement parce que le build réussit.

UN BUILD QUI RÉUSSIT ≠ UN PRODUIT FONCTIONNEL.

La réussite du build est uniquement une condition parmi les nombreuses conditions de livraison.

### 45.17 Rapport de tests

Consigne la campagne dans `docs/TEST-REPORT.md` :

- date, commit testé, commandes exécutées ;
- matrice routes × appareils avec le résultat de chaque case ;
- matrice workflows × appareils × navigateurs ;
- résultats des formulaires (cas 1 à 12) ;
- résultats visuels (différences mesurées par page et par viewport) ;
- résultats accessibilité (axe) et performance (LCP, CLS, INP, poids) ;
- bugs trouvés, corrections apportées, tests de non-régression ajoutés ;
- nombre total de tests : exécutés, réussis, échoués, ignorés (ignorés doit être égal à 0).

Chaque ligne du rapport doit correspondre à un test réellement exécuté (section 0.1).

---

# PARTIE J — CONDITIONS DE FIN, INTERDITS ET LIVRAISON

## 46. RÈGLE ABSOLUE DE FIN

NE DÉCLARE PAS LA MISSION TERMINÉE si :

- une page connue manque ;
- une route importante manque ;
- une image importante manque ;
- un logo manque ;
- une font nécessaire manque ;
- une interaction importante manque ;
- un lien interne pointe encore vers comptoirdelor.be ;
- un asset interne pointe encore vers comptoirdelor.be ;
- une page nouvellement découverte n'a pas été répliquée ;
- le build échoue ;
- des erreurs runtime critiques persistent ;
- une requête vers le domaine source apparaît pendant l'exécution ;
- un identifiant, une clé ou un traceur du site source est présent ;
- un test a été désactivé, ignoré ou affaibli ;
- `verify` échoue ;
- `PROGRESS.md` ou `docs/TEST-REPORT.md` est incomplet ou ne reflète pas la réalité.

La mission est terminée uniquement lorsque toutes les conditions suivantes sont satisfaites :

1. Toutes les pages découvertes sont répliquées.
2. Toutes les nouvelles pages découvertes pendant les scans récursifs sont répliquées.
3. Tous les assets nécessaires sont localisés lorsque possible.
4. Les images sont téléchargées localement lorsque possible.
5. Les doublons sont correctement gérés.
6. Les liens internes sont transformés en routes locales.
7. Les interactions importantes sont reproduites.
8. Le responsive est reproduit.
9. Le frontend fonctionne sans dépendance accidentelle au site source.
10. Une recherche globale du domaine source ne trouve plus aucune référence interne.
11. Une nouvelle passe complète confirme encore l'absence de référence interne.
12. Les routes principales fonctionnent.
13. Le build production fonctionne.
14. Le projet est structuré proprement pour WordPress Headless.
15. Tous les workflows d'achat, de vente, de commande ou de transaction réellement présents sur le site source ont été testés de bout en bout.
16. Aucun bouton, formulaire ou étape commerciale importante n'est visuellement présent sans comportement fonctionnel correspondant.
17. Les états loading, erreur, succès et validation des workflows sont correctement gérés.
18. Les workflows restent utilisables sur desktop, tablette et mobile.
19. Une passe de non-régression complète ne révèle aucune fonctionnalité cassée.
20. Le projet peut remplacer les données mockées par les données WordPress/API sans refaire l'interface.
21. Les performances, l'accessibilité raisonnable et la sécurité frontend ont été contrôlées.
22. Une campagne complète de tests de bout en bout a été exécutée.
23. Toutes les routes ont été testées individuellement.
24. Toutes les fonctionnalités interactives ont été réellement utilisées et testées.
25. Tous les workflows ont été testés de leur début jusqu'à leur état final.
26. Tous les formulaires ont été testés avec données valides et invalides.
27. Les états loading, erreur et succès ont été vérifiés.
28. Le site a été testé sur desktop, tablette et mobile.
29. Les tailles d'écran principales ont été vérifiées.
30. Aucun débordement horizontal ou problème responsive critique ne subsiste.
31. La console ne présente plus d'erreur JavaScript critique.
32. Les requêtes réseau critiques ne présentent plus d'erreur.
33. Aucun asset important ne retourne 404.
34. Une campagne complète de non-régression a été effectuée après les dernières corrections.
35. Un parcours utilisateur réel complet a été effectué de bout en bout.
36. Aucun bouton important ne reste sans comportement fonctionnel.
37. Aucun workflow important ne reste partiellement implémenté.
38. Aucun problème connu ne reste volontairement non corrigé.
39. Le projet a été validé fonctionnellement et visuellement sur PC, tablette et téléphone.
40. Le projet ne doit être déclaré TERMINÉ qu'après réussite de cette validation finale.
41. `verify` (ou l'enchaînement équivalent) passe intégralement, avec zéro test ignoré.
42. Le scan à trois niveaux (code, build, exécution) ne trouve aucune référence non justifiée au domaine source.
43. Aucun identifiant, aucune clé et aucun traceur du site source n'est présent dans le projet.
44. Aucune donnée saisie n'est transmise au site source ou à ses prestataires.
45. Les calculs métier sont couverts par des tests unitaires qui passent.
46. Les tests de bout en bout passent sur Chromium, Firefox et WebKit.
47. Les documents de livraison (`README.md`, `PROGRESS.md`, `docs/*`, dont `TEST-REPORT.md` et `KNOWN-LIMITATIONS.md`) sont complets, exacts et à jour.
48. L'identité de marque est centralisée et le projet est protégé contre l'indexation hors production.

## 47. ORDRE DE TRAVAIL FINAL

Suis exactement cette logique :

1. PRÉPARER (dépôt git, structure, `PROGRESS.md`, outillage)
2. EXPLORER
3. CARTOGRAPHIER
4. ANALYSER
5. TÉLÉCHARGER
6. DÉDUPLIQUER
7. RÉPLIQUER
8. LOCALISER LES LIENS
9. IMPLÉMENTER LES INTERACTIONS, FORMULAIRES, WORKFLOWS ET LE BACKEND LOCAL NÉCESSAIRE
10. TESTER (visuel et fonctionnel, par groupe de pages)
11. SCANNER LE PROJET (code, build, exécution)
12. DÉCOUVRIR LES PAGES MANQUANTES
13. RÉPLIQUER LES NOUVELLES PAGES
14. TÉLÉCHARGER LEURS ASSETS
15. DÉDUPLIQUER
16. LOCALISER
17. RESCANNER
18. RÉPÉTER JUSQU'À ZÉRO RÉFÉRENCE SOURCE
19. FINALISER LA COUCHE WORDPRESS HEADLESS
20. AUDIT FINAL (URL, images, assets, code, SEO, accessibilité, performance, sécurité)
21. BUILD PRODUCTION
22. TESTS VISUELS
23. TESTS FONCTIONNELS, WORKFLOWS, FORMULAIRES ET INTERACTIONS
24. TESTS DES ROUTES
25. TESTS RESPONSIVE
26. TESTS DES ASSETS
27. TESTS CONSOLE / RÉSEAU
28. NON-RÉGRESSION
29. TEST FINAL DE BOUT EN BOUT — PC, TABLETTE, TÉLÉPHONE
30. RAPPORTS FINAUX
31. LIVRAISON

## 48. CONDITION FINALE ABSOLUE — NE PAS S'ARRÊTER TROP TÔT

Tu ne dois PAS t'arrêter lorsque :

- le frontend compile ;
- le build réussit ;
- la homepage fonctionne ;
- les pages semblent visuellement correctes ;
- quelques routes fonctionnent ;
- les principaux composants sont présents.

Ces éléments sont insuffisants.

Tu dois continuer jusqu'à avoir réalisé l'intégralité du processus :

```
EXPLORATION
→ RÉPLICATION
→ LOCALISATION DES ASSETS
→ LOCALISATION DES LIENS
→ AUDIT RÉCURSIF
→ RÉPLICATION DES PAGES MANQUANTES
→ TESTS VISUELS
→ TESTS FONCTIONNELS
→ TESTS DES WORKFLOWS
→ TESTS DES FORMULAIRES
→ TESTS DES INTERACTIONS
→ TESTS DES ROUTES
→ TESTS RESPONSIVE
→ TESTS DES ASSETS
→ TESTS CONSOLE / RÉSEAU
→ BUILD PRODUCTION
→ TEST DE NON-RÉGRESSION
→ TEST FINAL DE BOUT EN BOUT
→ VALIDATION DESKTOP
→ VALIDATION TABLETTE
→ VALIDATION MOBILE
→ AUDIT FINAL
```

### 48.1 Test obligatoire de bout en bout

À la toute fin, tu dois utiliser réellement l'application comme un utilisateur.

Tu dois parcourir les pages, cliquer sur les boutons, utiliser les menus, remplir les formulaires, effectuer les workflows disponibles et vérifier les résultats.

Teste le projet sur :

- PC / Desktop ;
- Laptop ;
- Tablette ;
- Téléphone mobile.

Aucun workflow important ne doit être considéré comme valide sans avoir été exécuté de bout en bout.

### 48.2 Aucun bug accepté

Tu dois corriger les problèmes découverts pendant les tests.

Après chaque correction importante, effectue une nouvelle vérification afin de t'assurer que la correction n'a pas créé de régression.

Tu dois poursuivre les cycles :

```
TEST
→ BUG
→ CORRECTION
→ RETEST
→ NON-RÉGRESSION
```

jusqu'à ce que la campagne finale ne révèle plus de problème fonctionnel ou responsive connu.

### 48.3 Critère de livraison

La mission est considérée comme terminée UNIQUEMENT lorsque :

- toutes les pages découvertes sont répliquées ;
- toutes les routes fonctionnent ;
- tous les assets nécessaires fonctionnent ;
- tous les liens internes sont localisés ;
- aucune référence interne accidentelle au domaine source ne subsiste ;
- toutes les interactions importantes fonctionnent ;
- tous les formulaires fonctionnent ;
- tous les workflows disponibles fonctionnent de bout en bout ;
- les états loading / erreur / succès fonctionnent ;
- le responsive fonctionne ;
- le site fonctionne sur PC ;
- le site fonctionne sur tablette ;
- le site fonctionne sur téléphone ;
- aucun problème critique n'est présent dans la console ;
- aucun asset critique ne retourne 404 ;
- le build production fonctionne ;
- le test de non-régression est réussi ;
- le test final de bout en bout est réussi ;
- toutes les conditions de la section 46 sont satisfaites.

NE DÉCLARE PAS LA MISSION TERMINÉE AVANT CETTE VALIDATION.

Le but n'est pas simplement de produire une copie visuelle.

Le but est de produire une réplique frontend complète, autonome, responsive, interactive et fonctionnelle, préparée pour WordPress Headless, dont les pages, composants, interactions et workflows ont été réellement testés de bout en bout.

## 49. INTERDITS ABSOLUS

Il est interdit :

- de déclarer réussi un test non exécuté, ou de présenter un résultat supposé comme un résultat mesuré ;
- de désactiver, ignorer, affaiblir ou supprimer un test pour obtenir une campagne verte ;
- de laisser du Lorem Ipsum, du contenu inventé ou des textes de remplissage ;
- de laisser un élément interactif uniquement décoratif ;
- de remplacer une page manquante par une route vide ou une page générique ;
- de remplacer une URL source par une route locale sans répliquer la page correspondante ;
- de conserver une dépendance accidentelle au domaine source (lien, asset, requête, donnée) ;
- de réutiliser les identifiants, clés, traceurs ou comptes tiers du site source ;
- de soumettre des données réelles sur le site source pendant l'exploration ;
- d'envoyer des données du projet local vers le site source ou ses prestataires ;
- d'intégrer un paiement réel ou de simuler une transaction comme si elle était réelle ;
- d'intégrer un secret dans le code exécuté par le navigateur ;
- de coder en dur l'identité de marque dans les composants ;
- de contourner une protection technique du site source ;
- d'utiliser des nombres flottants pour des montants ;
- de s'arrêter parce que le build passe ou parce que le site « ressemble » à la source.

## 50. GESTION DES BLOCAGES ET DES LIMITES

Un blocage réel n'est jamais une excuse pour s'arrêter ni pour tricher. Face à un obstacle :

1. essaie au moins deux approches alternatives raisonnables ;
2. si l'obstacle persiste, documente-le dans `docs/KNOWN-LIMITATIONS.md` : description, preuve (erreur, capture, réponse HTTP), approches tentées, solution de repli mise en place, action nécessaire pour lever le blocage ;
3. mets en place la meilleure solution de repli fidèle et fonctionnelle (mock propre, état de repli, composant fidèle alimenté par des données de référence) ;
4. continue tout le reste de la mission.

Exemples de blocages légitimes : zone protégée par authentification ou CAPTCHA, backend privé, asset non téléchargeable ou sous licence non redistribuable, formule de calcul non observable, service tiers nécessitant un compte.

Ne sont PAS des blocages légitimes : manque de temps, complexité d'une animation, difficulté d'un comportement responsive, test qui échoue.

## 51. RAPPORT FINAL DE LIVRAISON

À la fin, livre un rapport synthétique et factuel contenant :

1. le résumé de la mission et l'état final ;
2. les compteurs finaux (pages, routes, assets, doublons, références, passes récursives, workflows, tests) ;
3. le résultat de chaque condition de la section 46, avec la preuve associée (commande, rapport, capture) ;
4. la matrice de validation PC / tablette / téléphone et Chromium / Firefox / WebKit ;
5. les écarts connus avec le site source, et leur justification ;
6. les limitations et blocages (renvoi vers `docs/KNOWN-LIMITATIONS.md`) ;
7. la liste de ce qui doit être remplacé ou configuré avant une mise en production (identité, contenus, clés, fournisseurs de prix, de paiement et d'email, connexion WordPress) ;
8. les instructions exactes pour lancer le projet, les tests et le mode WordPress.

Si une condition n'est pas satisfaite, le rapport doit le dire clairement : dans ce cas, la mission n'est pas terminée et tu dois continuer à travailler.

## 52. CONSIGNE D'EXÉCUTION

Commence maintenant.

Ne demande pas de confirmation pour chaque étape.

Commence par analyser :

https://www.comptoirdelor.be/

Ne te contente pas d'une copie de la homepage.

Parcours le site de manière récursive.

Analyse le site source, construis la cartographie, réplique le frontend, télécharge les images et assets localement, évite les doublons, localise les liens, mets en place les fonctionnalités et le backend nécessaire lorsque celui-ci est requis pour faire fonctionner correctement les workflows, puis effectue tous les tests.

Réplique fidèlement le design, le contenu, les interactions, les animations et le responsive.

Si une fonctionnalité nécessite un backend pour fonctionner correctement, mets en place l'architecture backend nécessaire au lieu de laisser une fonctionnalité cassée ou fictive.

Lorsque le backend source n'est pas accessible, utilise une architecture locale propre et clairement séparée afin de permettre son remplacement ultérieur par WordPress ou une API réelle.

Après la première réplication, scanne l'intégralité du projet local (code, build et exécution) pour retrouver toute référence restante vers comptoirdelor.be.

Pour chaque nouvelle page trouvée, retourne sur le site source, analyse-la, réplique-la et télécharge ses assets.

Puis rescane tout le projet.

Continue cette boucle autant de fois que nécessaire.

Tu dois continuer jusqu'à ce qu'une analyse complète du projet local ne trouve absolument plus aucune référence interne au site :

https://www.comptoirdelor.be/

À la fin, teste réellement l'ensemble du système.

PC.
TABLETTE.
TÉLÉPHONE.

Teste les pages.
Teste les routes.
Teste les boutons.
Teste les formulaires.
Teste les interactions.
Teste les workflows.
Teste les erreurs.
Teste les états loading.
Teste les états succès.
Teste les états vides.
Teste les workflows d'achat, de vente, de commande ou de transaction lorsqu'ils existent.
Teste la navigation.
Teste le responsive.
Teste les assets.
Teste le réseau.
Teste la console.
Teste le build.
Teste la non-régression.

Aucune fonctionnalité ne doit être laissée uniquement en apparence.

Aucun workflow ne doit être laissé partiellement fonctionnel.

Aucun bug connu ne doit être ignoré.

Continue à corriger et retester jusqu'à obtenir une validation finale complète.

Ne t'arrête pas simplement parce que le projet compile.

Ne t'arrête pas simplement parce que le site ressemble au site source.

Le résultat final doit être un frontend local autonome, extrêmement fidèle au site source, structuré proprement, fonctionnel de bout en bout et prêt à être utilisé dans une architecture WordPress Headless.

**PRIORITÉS ABSOLUES :**

- FIDÉLITÉ
- EXHAUSTIVITÉ
- ASSETS LOCAUX
- DÉDUPLICATION
- LIENS LOCALISÉS
- RESPONSIVE
- INTERACTIONS
- ANIMATIONS
- WORKFLOWS ACHAT / VENTE
- FORMULAIRES FONCTIONNELS
- ÉTATS LOADING / ERREUR / SUCCÈS
- RESPONSIVE FONCTIONNEL
- TESTS DE BOUT EN BOUT SUR PC, TABLETTE ET TÉLÉPHONE
- QUALITÉ DU CODE
- PERFORMANCE
- ACCESSIBILITÉ
- SÉCURITÉ FRONTEND
- NON-RÉGRESSION
- AUDIT RÉCURSIF
- ZÉRO RÉFÉRENCE INTERNE ACCIDENTELLE AU SITE SOURCE
- AUCUN IDENTIFIANT NI TRACEUR DU SITE SOURCE
- IDENTITÉ DE MARQUE CENTRALISÉE ET REMPLAÇABLE
- VÉRACITÉ DES RAPPORTS

Ne t'arrête pas tant que ces critères ne sont pas remplis.

ARRÊTE-TOI UNIQUEMENT APRÈS AVOIR VALIDÉ LE PROJET DE BOUT EN BOUT.
