# Backend local — Comptoir de l'Or

Le site local n'est plus une simple réplique statique : il embarque son propre
backend (données + API REST + workflows), pour que le parcours visiteur soit
identique à celui du site en ligne, de la fiche produit jusqu'à la commande.

## 1. Démarrage

```bash
npm install
npm run data      # (re)génère data/*.json et copie les images du catalogue
npm run build
npm start         # http://localhost:3000
```

En développement : `npm run dev`.

Vérifications :

```bash
npm run typecheck                                  # TypeScript
npm run lint                                       # ESLint
BASE_URL=http://localhost:3000 npm run smoke       # 47 contrôles de bout en bout
BASE_URL=http://localhost:3000 npm run audit:routes            # échantillon rapide
BASE_URL=http://localhost:3000 npm run audit:routes -- --all   # les 22 820 routes
```

`next build` n'exécute pas ESLint (`eslint.ignoreDuringBuilds`) : le lint se
lance à part, une règle de style ne peut donc jamais bloquer une mise en
production. La configuration est passée au format plat d'ESLint 9
(`eslint.config.mjs`) ; l'ancien `.eslintrc.json` ne fonctionnait plus.

## 2. Sources de données

| Source | Contenu | Script | Sortie |
| --- | --- | --- | --- |
| `scrapper/output/comptoirdelor` | 243 fiches + 738 images du crawler | `npm run data:catalog` | `data/catalog.json`, `public/catalog/<slug>/` |
| `crawl-data/blocks/boutique__*` | 676 produits + 69 catégories de la boutique PrestaShop | `npm run data:shop` | `data/products.json`, `data/categories.json` |
| `crawl-data/blocks/*` | 22 657 routes répliquées | `npm run data:pages` | `data/pages.json` |
| `src/content/locations.json` | 190 bureaux | — | lu directement |

Le chemin du catalogue se surcharge avec `CATALOG_DIR` :

```bash
CATALOG_DIR=D:/exports/comptoirdelor npm run data:catalog
```

Les produits de la boutique sont extraits de l'attribut `#product-details
[data-product]` que PrestaShop sérialise dans chaque fiche : prix HT/TTC, TVA,
stock, référence, fabricant, caractéristiques, galerie. Rien n'est réinventé.

## 3. Routage

Le crawl avait produit **26 789 fichiers `page.tsx`**, ce qui faisait échouer
`next build` sous Windows (`EMFILE: too many open files`, et dépassement de la
limite de 260 caractères sur les lots d'enchères les plus profonds).

Toutes ces routes passent désormais par une seule route attrape-tout,
`src/app/[...slug]/page.tsx`, qui résout le chemin contre `data/` puis choisit
le gabarit :

1. produit boutique → `ProductTemplate` (galerie, stock, ajout au panier) ;
2. `/boutique/zoeken/` → recherche sur tout le catalogue ;
3. catégorie boutique (et ses `/page-N/`) → `CategoryTemplate` (facettes, tri,
   pagination) ;
4. listing orphelin → redirection 308 vers la catégorie parente ;
5. URL de zoom PrestaShop (`/boutique/<id>-large_default/<slug>.jpg/`) →
   redirection vers la fiche produit ;
6. toute autre page → ses blocs de contenu extraits (`PageBlocks`) ;
7. **repli catalogue** → fiche importée du crawler (`CatalogTemplate`).

Le point 7 comble un vrai trou : le crawl du site n'avait pas atteint
**161 des 243 pages** que le catalogue du crawler, lui, avait relevées — toutes
les actualités sauf 13, 16 réponses de la FAQ, les 30 articles du blog
« Un bien précieux », les guides `/acheter/or/lingots/**`, les pages de cours
`/prix-actuel-de-lor/` et `/prix-actuel-de-largent/`… Elles renvoyaient un 404 ;
elles servent maintenant le texte et les images du catalogue.

Un index de contrôle est disponible sur **`/catalogue/`** : les 243 fiches et
leurs 738 images, avec recherche, filtre par catégorie et lien vers la route
qu'elles alimentent.

Routes écrites à la main, conservées telles quelles : `/`, `/bureaux/`,
`/bureaux/[slug]/`, plus les nouvelles `/panier/`, `/commande/`,
`/commande/confirmation/`.

`next build` passe en ~2 min et prérend les 190 pages bureaux ; le reste est
rendu à la demande.

## 4. Pages statiques devenues interactives

`src/components/PageBlocks.tsx` remplace, à l'affichage, les blocs inertes
récupérés au crawl par leur équivalent React branché sur le backend :

| Bloc d'origine | Remplacé par | Pages concernées |
| --- | --- | --- |
| `.locatiezoeker` | `LocationFinder` | toutes les pages qui l'affichent |
| `.formulier` avec `<form>` | `ContactForm` | `/contact/` |
| `.formulier` avec `<form>` | `AppointmentForm` | `/planifiez-votre-rendez-vous/` |
| — (injecté) | `EstimationForm` | `/estimation-gratuite/` |
| — (injecté) | `MetalPrices` | `/prix-actuel-de-lor/`, `/prix-actuel-de-largent/`, `/cours-actuel-du-platine/`, `/cours-actuel-du-palladium/` |

Le formulaire newsletter du pied de page poste réellement sur
`/api/newsletter/` (double opt-in, comme en ligne).

## 5. API REST

Toutes les réponses d'erreur partagent la même enveloppe :
`{ "error": { "code", "message", "details?" } }`.

### Catalogue

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | état des jeux de données (503 si un fichier manque) |
| GET | `/api/products` | `category, search, metal, manufacturer, minPrice, maxPrice, inStock, sort, page, limit, facets` |
| GET | `/api/products/:id` | fiche + produits liés + disponibilité (accepte l'id ou le slug) |
| GET | `/api/categories` | arbre complet, ou un nœud via `?path=` |
| GET | `/api/catalog` | fiches importées du crawler (`search, category, pageType, withImages`) |
| GET | `/api/catalog/:slug` | une fiche avec ses images locales |
| GET | `/api/pages` | index des routes répliquées ; `?route=…&blocks=1` renvoie le contenu |
| GET | `/api/search` | recherche transverse : produits, pages, catalogue, bureaux |

### Métaux & bureaux

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/prices` | cotations Or / Argent / Platine / Palladium (€/g, €/kg, €/oz) |
| GET | `/api/prices/:metal` | `or`, `argent`, `platine`, `palladium` (ou `gold`, `silver`, …) |
| GET | `/api/locations` | `q, country, province, lat, lon, limit` (tri par distance si lat/lon) |
| GET | `/api/locations/:slug` | un bureau, ses horaires du jour et ses créneaux |

Les cotations viennent des valeurs relevées par le crawler, avec une dérive
intrajournalière déterministe pour que les widgets bougent comme en ligne. Pour
brancher un vrai flux, définissez `METALS_API_URL` (même forme de réponse) ;
si le fournisseur est injoignable, le backend retombe sur les valeurs de
référence sans jamais casser la page.

### Panier & commande

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/cart` | panier courant + devis de port (`method`, `country`) |
| POST | `/api/cart` | `{ path, quantity }` (`productId` accepté en repli) |
| PATCH | `/api/cart` | `{ path, quantity, method, country }` |
| DELETE | `/api/cart` | `?path=` pour une ligne, sans paramètre pour tout vider |
| GET | `/api/orders` | `?email=` — commandes d'un client |
| POST | `/api/orders` | transforme le panier en commande |
| GET | `/api/orders/:reference` | une commande |
| PATCH | `/api/orders/:reference` | `{ status }` — tient lieu de retour du PSP |

Le panier vit dans un cookie `cdo_cart` (httpOnly, 30 jours) et son contenu est
recalculé à chaque lecture contre le catalogue : un prix ou un stock qui change
se répercute immédiatement, comme sur PrestaShop.

Les lignes sont identifiées par le **chemin** du produit, pas par son id
PrestaShop : la boutique publie 279 articles sous deux URL (une française, une
néerlandaise) qui partagent le même id mais portent un nom et un prix
différents — p. ex. `lingot-umicore-1-kilo-argent` à 2 592 € et
`zilverbaar-umicore-1000-gram` à 2 579 €. La clé par chemin garantit qu'un
panier facture bien l'article de la page visitée.

**Frais de port** — transcrits de `/boutique/info/livraison/` :

| Destination | Montant | Transporteur | Port | Frais admin. |
| --- | --- | --- | --- | --- |
| Retrait | < 5 000 € | Bureau | 5,95 € | 4,95 €* |
| Retrait | ≥ 5 000 € | Bureau | gratuit | gratuit |
| BE/NL/DE/LU | ≤ 200 € | PostNL recommandé | 5,95 € | 4,95 €* |
| BE/NL/DE/LU | 200 – 5 000 € | PostNL (UPS DE & LU) | 15 € | 4,95 €* |
| BE/NL/DE/LU | ≥ 5 000 € | PostNL (UPS DE & LU) | gratuit | gratuit |
| Reste de l'Europe | tous | UPS | 20 € | 4,95 €* |

\* les frais administratifs ne s'appliquent qu'aux commandes jusqu'à 1 000 €.

### Formulaires

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/contact` | message au service clientèle |
| POST | `/api/newsletter` | inscription (double opt-in) |
| PATCH | `/api/newsletter` | `{ email, action: "confirm" \| "unsubscribe" }` |
| GET | `/api/appointments` | `?location=&date=` — créneaux libres |
| POST | `/api/appointments` | réservation (refuse un créneau déjà pris ou hors horaires) |
| POST | `/api/estimations` | estimation de rachat à partir du cours du jour |

Chaque formulaire valide côté serveur (champs obligatoires, e-mail, bornes
numériques, pot de miel anti-bot) et renvoie les erreurs champ par champ dans
`error.details`.

## 6. Persistance

`src/server/store.ts` écrit dans `data/runtime/*.json` : `carts`, `orders`,
`subscribers`, `contact-messages`, `appointments`, `estimations`. Les écritures
sont sérialisées par collection et atomiques (fichier temporaire + renommage),
sans aucune dépendance externe — le backend démarre avec `npm start`, rien
d'autre à installer.

Pour repartir de zéro : supprimez `data/runtime/`.

## 7. Bascule vers un WordPress headless

`src/lib/wp.ts` lit le backend local par défaut et bascule sur une vraie API
WordPress dès que `NEXT_PUBLIC_WORDPRESS_API_URL` est définie, sans toucher aux
composants. `/api/pages` expose déjà le même modèle de lecture (pages, contenu,
menus) que `wp/v2`.

## 8. Limite connue

La boutique en ligne tourne sur un front PrestaShop distinct dont la feuille de
style n'a pas été récupérée par le crawl. Les gabarits `/boutique/**`,
`/panier/` et `/commande/` sont donc habillés par `src/styles/shop.css`, écrit
avec la palette du site principal (bleu nuit / or) : la structure et les
parcours sont fidèles, le pixel-perfect de la boutique demanderait de crawler
le CSS de `shop-comptoirdelor.be`.

## 9. Fidélité visuelle

Le premier jet rendait la réplique « cassée » sur la majorité des pages. Quatre
causes, toutes corrigées :

### 9.1 Le reset local écrasait le thème du site

`src/app/globals.css` contenait un reset écrit **avant** que le crawl ne
produise `theme.css` : `html, body { margin: 0; padding: 0 }`, une police de
repli, des règles sur `a` et `img`. Chargé après le thème, il annulait
notamment `body { padding-top: 192px }` — l'offset qui dégage le header
`position: fixed`. Les ~190 premiers pixels de **chaque** page passaient sous
le header.

`globals.css` ne contient plus que des ajouts qui ne redisent rien du thème.
L'offset est devenu dynamique : `HeaderOffset` mesure le header et alimente
`--cdo-header-height`, les valeurs du thème (192 / 117 / 50 px) restant la
valeur par défaut rendue côté serveur.

### 9.2 Les sections perdaient leurs attributs

`LegacyBlock` reconstruisait l'élément racine de chaque bloc à partir de son
seul `className`, perdant `id` (ciblé par `#main-header`, `#wrapper`, les ancres
internes), `style` et les `data-*`. Le bloc est désormais injecté tel quel dans
un conteneur `display: contents`, qui n'ajoute aucune boîte.

### 9.3 Trois sites sur quatre n'avaient aucune feuille de style

Le crawl ne gardait que les sections `<body>` et jetait les `<link>`. Seul le
thème WordPress avait été capturé : la boutique PrestaShop, la marketplace
pre-owned et la plateforme d'enchères — **22 539 des 22 657 routes** — se
rendaient sans aucun CSS.

`npm run assets:styles` télécharge ces feuilles avec leurs polices et icônes
(`public/styles/<bundle>.css` + `public/styles/<bundle>/`), puis réécrit chaque
sélecteur pour le confiner à un conteneur (`scripts/lib/scope-css.mjs`) : une
règle `body` ou `.container` étrangère ne peut plus restyler le header et le
footer partagés.

| Bundle | Source | Routes | Conteneur |
| --- | --- | --- | --- |
| `shop` | shop-comptoirdelor.be | `/boutique/**`, `/panier/`, `/commande/` | `.site-shop` |
| `preowned` | pre-owned.goudwisselkantoor.nl | `/occasion/**` | `.site-preowned` |
| `auction` | veiling.goudwisselkantoor.nl | `/encheres/**` | `.site-auction` |

### 9.4 Les widgets JavaScript étaient inertes

L'extraction ne gardait pas les `<script>`, et du HTML injecté n'exécute de
toute façon aucun script : carrousels Swiper empilés, onglets produits figés,
accordéons bloqués. `LegacyWidgets` réanime tout cela — Swiper est chargé
paresseusement, et seulement sur les pages qui contiennent une piste.

### 9.5 Images

Les fiches PrestaShop publient chaque photo deux fois : une vignette 125 px
pour la bande et, pour la seule couverture, le master 1000 px. L'extraction
concaténait les deux listes, si bien que `images[0]` — utilisé pour la grille
**et** pour la visionneuse — était la vignette agrandie ×2 (grille) et ×4,2
(fiche). Chaque diapo porte maintenant son `thumb` et son `src`, et
`npm run assets:shop-images` a récupéré les 519 masters absents :
**1 547 / 1 547 photos produit sont en 1000 px.**

### 9.6 Contrôle

```bash
npm run audit:layout              # 1440×900
npm run audit:layout -- --mobile  # 375×812
npm run audit:layout -- --shots   # + captures plein écran
```

Un navigateur réel visite un échantillon de chaque famille de pages et signale
le contenu passé sous le header, les sections à hauteur nulle ou invisibles,
les images cassées ou agrandies, le débordement horizontal et les carrousels
non initialisés. Une image que le site source sert lui-même en dessous de sa
taille d'affichage est classée `image-upscaled-source` (conforme, non
bloquante) : le script compare avec les variantes présentes dans
`public/images`.

Dernier état : **48/49 routes sans défaut** en desktop comme en mobile,
**103/109** sur l'échantillon large.

### 9.7 Images distantes

Le crawl avait laissé **84 477 images** pointant encore vers les CDN sources.
`npm run assets:remote-images` en a rapatrié **10 500 (2,0 Go, 0 échec)** et
réécrit les 1 762 blocs correspondants : ce sont toutes les URL **non signées**,
elles sont donc désormais locales.

Restent **73 977 URL signées** (`?Expires=…&Signature=…`) du CDN des enchères.
Une tentative de récupération complète a été lancée puis interrompue : le
volume réel est d'environ **44 Go** (moyenne ~600 Ko par photo de lot, et non
les 156 Ko qu'un échantillon de 24 URL laissait croire) pour ~2 h 30 de
transfert, et ~37 % des URL répondent `403` quoi qu'il arrive.

Les pages `/encheres/**` se rendent correctement ; seules les vignettes de lots
restent servies par le CDN — visibles avec une connexion, absentes hors ligne.

Pour retenter malgré tout :

```bash
CONCURRENCY=24 npm run assets:remote-images -- --include-signed
```

> **Attention** — le script ne réécrit les blocs qu'une fois **tous** les
> téléchargements terminés. Une exécution interrompue laisse ses fichiers sur
> le disque sans que rien ne les référence, et il n'existe pas de reprise : le
> nom local dérive du hash du contenu, qu'il faut donc re-télécharger. C'est ce
> qui s'est produit ici.

`npm run assets:orphans` recense les fichiers de `public/images` qu'aucun bloc
ne référence (`--delete` pour les supprimer). État actuel : **32 387 fichiers,
24,7 Go**, dont ~24 000 issus de la tentative interrompue.

Le balayage du corpus (28 806 blocs, 5,2 Go) passe par
`scripts/lib/scan-blocks.mjs` : pas de `JSON.parse`, pré-filtre `indexOf`, et
8 threads. **36 secondes** au lieu de plus d'une heure — la première version
appliquait au texte brut un motif qui repartait en arrière sur toute la
longueur des URL CloudFront (~700 caractères sans guillemet ni espace).

`npm run build` fixe `--max-old-space-size=4096` : un build a échoué une fois
(`code 134`, OOM) alors qu'un téléchargement tournait en parallèle.

## 10. E-mails de commande & factures

À chaque commande passée sur le site, le backend génère une **facture PDF** et
envoie un **e-mail de confirmation** avec la facture en pièce jointe.

### 10.1 Mise en route

Les identifiants et l'identité de la boutique se règlent dans `.env.local`
(copie de `.env.example`, ignoré par git) :

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=votre-adresse@gmail.com
SMTP_PASS=mot-de-passe-application-16-caracteres
SHOP_NAME=Maison Joubert
SHOP_ADDRESS=Rue Exemple 1|1000 Bruxelles|Belgique
SHOP_EMAIL=contact@exemple.com
# SHOP_IBAN / SHOP_BIC / SHOP_BANK si vous acceptez le virement
```

Pour Gmail : compte Google → Sécurité → **Mots de passe des applications**
(un mot de passe de 16 caractères, pas le mot de passe du compte). Sans
`SMTP_USER`/`SMTP_PASS`, la commande fonctionne quand même — l'envoi est
simplement ignoré (`email.skipped`).

### 10.2 Points d'entrée

| Méthode | Route | Rôle |
| --- | --- | --- |
| POST | `/api/orders` | crée la commande **puis** envoie l'e-mail + facture |
| GET | `/api/orders/:ref/invoice` | la facture en PDF (`?download=1` pour forcer le téléchargement) |
| POST | `/api/orders/:ref/email` | (re)envoie l'e-mail de confirmation |

Test de bout en bout (serveur lancé) :

```
BASE_URL=http://localhost:3100 npm run mail:test           # commande + facture
npm run mail:test -- --to=vous@exemple.com                 # vers votre adresse
npm run mail:test -- --resend=CDO-XXXX-XXXX                 # renvoyer une commande
```

### 10.3 Contenu

- **Facture** (`src/server/invoice-pdf.ts`, pdfkit) : en-tête, coordonnées
  client, code-barres Code128 de la référence, tableau des articles, totaux et
  pied légal — reprend la mise en page de la facture de référence, **de-brandée**
  et pilotée par les données réelles de la commande. Elle indique l'état réel
  (« Commande payée » ou « Montant à régler ») ; ce n'est pas une relance.
- **E-mail** (`src/server/emails/order-confirmation.ts`) : message HTML propre
  qui confirme la commande, récapitule les lignes et joint la facture.

L'identité affichée (nom, adresse, coordonnées bancaires) vient uniquement de
`.env.local` : rien n'est codé en dur, et la facture ne se présente jamais au
nom d'une autre entreprise.

### 10.4 Dépendances

`nodemailer` (SMTP), `pdfkit` (PDF), `bwip-js` (code-barres). Déclarés dans
`serverExternalPackages` (next.config) pour que pdfkit lise ses métriques de
police depuis `node_modules` à l'exécution.

## 11. Note de build (Windows)

Deux garde-fous liés à la taille du projet (94 000 fichiers dans `public/`,
5 Go dans `crawl-data/`) :

- `next start` reconstruit au démarrage l'index des fichiers de `public/` par un
  `recursiveReadDir` qui fait un spread d'un tableau de toutes les entrées ; au
  delà de ~125 000 fichiers dans un même dossier, V8 lève
  « Maximum call stack size exceeded ». `npm run assets:orphans -- --delete`
  garde `public/images` sous ce seuil (94 815 fichiers actuellement).
- `outputFileTracingExcludes` (next.config) sort `public/`, `crawl-data/` et
  `data/` de l'étape « Collecting build traces » : sans ça, le traceur bute
  par intermittence sur ces dizaines de milliers de fichiers (ENOENT sur un
  `.nft.json`). Ces traces ne servent qu'au mode `output: standalone`, non
  utilisé ici.
