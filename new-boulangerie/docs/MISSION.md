# MISSION — Reproduire fidèlement le site Sweet Morels en code

> Lis ce fichier en entier avant d'agir. C'est ta source de vérité pour toute la mission.
> Si la session est interrompue ou si ton contexte est réinitialisé : relis ce fichier, puis `docs/PROGRESS.md`, et reprends exactement là où tu t'étais arrêté.

---

## 0. Ce que tu dois produire

Un projet web exécutable localement qui reproduit, au pixel et au comportement près, le site **https://sweet-morels.framer.website/** : toutes ses pages, ses mises en page responsive, son écran de chargement, ses animations, ses interactions et son panier.

Pas une réinterprétation ni une « inspiration » : une reconstruction **mesurée** sur l'original et **vérifiée** par comparaison automatique de captures d'écran.

Le travail n'est terminé que lorsque les critères mesurables de la section 12 sont atteints et prouvés par des fichiers dans `compare/` et des tests Playwright verts.

---

## 1. Faits déjà vérifiés sur le site (point de départ, à confirmer pendant l'audit)

### 1.1 Nature du site

C'est le template Framer **payant « Sweet Morels »** (boutique de donuts fictive) créé par **Mino Area** (profil Framer `@bao-chan-lsn0jd`). Il est vendu 59 $ sous licence **Single-Use** (voir section 10).

Le site est généré par Framer : HTML pré-rendu côté serveur, CSS en ligne dans le `<head>`, animations pilotées par **Motion** (ex-Framer Motion), images et polices servies depuis `framerusercontent.com`.

La boutique repose sur le plugin **Framer Commerce**, qui relie le site à **Shopify** :
- il injecte un script dans le site ;
- il synchronise les produits Shopify dans le CMS Framer ;
- il gère le panier ;
- il redirige vers le checkout Shopify pour le paiement.

Le template est décrit comme rose, en grille dynamique, avec des « micro-interactions ludiques ».

### 1.2 Pages (d'après `sitemap.xml`)

| Route | Contenu principal |
|---|---|
| `/` | Accueil — hero « Sweet Morels » |
| `/about` | « Story behind flavor » |
| `/contact` | « Sweet talk starts » + formulaire |
| `/framer-commerce` | Boutique — « Sweet Moments Start Here », filtres, grille de produits |
| `/style/soft-baked`, `/style/cream-filled`, `/style/extra-glazed` | Boutique filtrée par catégorie (une vraie page par filtre) |
| `/framer-commerce/<slug>` × 6 | Fiches produits : `creamy-blossom`, `cocoa-dreamer`, `velvet-sprinkle`, `caramel-drizzle`, `sugared-delight`, `sugar-cloud` |
| `/legal/term` | « Term of Service » |
| 404 | Annoncée par le template, non vérifiée : à capturer via une URL inexistante |

**Hors périmètre : `/get-template`.** C'est la page de vente du template par son auteur (offres 59 $ et 359 $, paiement Lemon Squeezy, formulaire de contact vers l'auteur). Elle ne fait pas partie du site de la boulangerie : ne la reproduis pas. Note-le dans `docs/DECISIONS.md`.

**Garde exactement les mêmes routes.** L'audit, les comparaisons et les tests s'appuient sur cette correspondance un-à-un. Un éventuel renommage (ex. `/shop`) viendra plus tard, avec des redirections.

### 1.3 Mises en page responsive

**Rien n'est encore confirmé.**

Hypothèse de départ : **3 layouts** (Desktop, Tablet, Phone). L'indice : le header apparaît 2 fois et le footer, l'écran de chargement et la liste des atouts 3 fois dans le DOM. Les seuils Framer par défaut seraient donc **≥ 1200 / 810–1199 / ≤ 809**.

**Confirme-les en lisant les `@media` du CSS d'origine, ou via le MCP Framer (Étape 0), puis utilise exactement ces seuils.** Relève aussi la largeur de conception de chaque layout. Reproduis ce que le site fait réellement, pas ce qu'un « bon responsive » ferait.

### 1.4 Inventaire préliminaire des sections

**Header (toutes les pages)** : logo (lien `/`), liens About, Contact, Shop (`/framer-commerce`), bouton **Cart (0)** avec compteur. Il existe en 2 variantes dans le DOM : vérifie s'il y a un menu mobile et son animation.

**Écran de chargement** : texte « LOADING » découpé en couches (« L » / « ADING »), compteur de pourcentage qui part de 0 %, grande image (1466 × 1458).

Points à déterminer :
- s'il s'affiche sur toutes les pages ou seulement sur l'accueil ;
- s'il s'affiche à chaque navigation ou seulement à la première visite ;
- sa durée et la façon dont il disparaît.

**Accueil `/`**
1. **Hero** : titre « Sweet Morels », texte « Soft bites and comforting sweetness made for slow mornings and sweeter moments. », bouton « Explore Sweetness » → `/framer-commerce`, grande image (4320 × 2430).
2. **Bande de 3 images** (3097 × 3000 chacune) : statique, glissante ou animée au défilement ? À déterminer.
3. **Manifeste** : « Bite Into Bold. Donut Like Never Before. », mots animés séparés « Happy », « bite », « melt », « yum », « bite », paragraphe, bouton « MORE ABOUT US ».
4. **« Handcrafted for sweet moments »** : titre découpé en deux lignes, image (560 × 448), 4 atouts numérotés : 01 Premium Ingredients, 02 Handcrafted Dough, 03 Freshly Filled, 04 Daily Sweetness.
5. **Ticker texte** : « FRESHLY GLAZED DONUTS MADE DAILY FOR EVERY SWEET CRAVING, SOFT BITES TO BRIGHTEN DAYS ».
6. **Galerie + marquee** : images en paires (1665 × 2082, 3045 × 1713, 3840 × 2160) et un défilement de « SWEET MORELS » (22 occurrences dans le DOM).
7. **Produits populaires** (intitulé exact à confirmer) : cartes Velvet Sprinkle, Caramel Drizzle, Cocoa Dreamer, Creamy Blossom. Chaque carte affiche une catégorie, un nom, un prix et un bouton « Bite Now ». Certaines cartes sont dupliquées dans le DOM : ligne en boucle, carrousel ou doublons responsive ? À déterminer.
8. **Bannière image**.
9. **« Follow the Sweet Perks »** : texte et bouton « follow us ».
10. **Footer** (toutes les pages) :
    - contact : `Hello@sweetmorels.com`, +1 234 567 890, adresse « Ocala, FL 34471, USA » ;
    - navigation : HOME, ABOUT US, SHOP, CONTACT ;
    - réseaux : Instagram, X ;
    - mentions : « © Sweet Morels™ All rights reserved 2026 », crédit « DESIGN & CREATED BY MINO », boutons GET TEMPLATE et TERM OF SERVICES.

**`/about`**
1. **Hero** : titre animé mot par mot « Story / behind / flavor » (le DOM contient aussi « favor » : vérifie ce qui s'affiche réellement), sous-titre « Bringing Warm Moments & Rich Flavors Through Every Sweet Bite With Softness Inside. », 2 images.
2. **Ticker** : le même texte, séparé par « - SWEET MORELS », et une bannière (4320 × 2430).
3. **4 cartes illustrées** : 01 Freshly Made, 02 Soft Comfort, 03 Sweet Craft, 04 Happy Moments.
4. **Équipe « FACES BEHIND SWEET MORELS »** : Jennie Vivian (Founder & Director), Amelia Hart (Creative Brand Manager), Isabella M. (Customer Experience Lead), Sophie Bennett (Customer Experience Lead), une photo 1320 × 1320 chacune.

**`/contact`** : titre « Sweet talk starts », image, puis formulaire :
- Name\* ;
- Phone ;
- Your digital address\* (email) ;
- Message ;
- bouton « Submit ».

**`/framer-commerce` et `/style/<slug>`**
- Titre « Sweet Moments Start Here ».
- Filtres ALL, SOFT BAKED, CREAM FILLED, EXTRA GLAZED. Ce sont des **liens vers des pages distinctes**, pas un filtrage côté client. Relève l'état actif de chaque filtre.
- Grille de produits avec bouton « Bite Now » (observe son action).

| Produit | Catégorie | Prix |
|---|---|---|
| Creamy Blossom | CREAM FILLED | $17.50 |
| Cocoa Dreamer | EXTRA GLAZED | $22.00 |
| Velvet Sprinkle | SOFT BAKED | $15.90 |
| Caramel Drizzle | CREAM FILLED | $20.50 |
| Sugared Delight | EXTRA GLAZED | $18.00 |
| Sugar Cloud | EXTRA GLAZED | $20.00 |

**Fiche produit `/framer-commerce/<slug>`**
- Galerie (6 balises image pour 4 fichiers en 1122 × 1402 sur Velvet Sprinkle : vérifie le comportement de la galerie).
- Catégorie, nom, ligne nutritionnelle (ex. « Calories 330 | Protein 12G | Carbs 43G »), description.
- Prix et prix barré (ex. $15.90 et $19.00).
- Sélecteur de quantité, bouton « ADD TO CART ».
- Bande « SWEET MORELS ».
- « MAYBE YOU LOVE IT » : 4 produits liés.

**`/legal/term`** : titre « Term of Service », sous-titre « The Rules of Engagement. », 5 sections numérotées (01 Acceptance of Terms → 05 Modifications to the Service).

**Composants partagés** : Header + panier, Footer, écran de chargement, carte produit (Accueil, Boutique, Produits liés), barre de filtres, ticker et marquee (au moins 4 usages), titres animés mot par mot. Construis-les une seule fois et réutilise-les.

### 1.5 Pièges connus

- **Chaque bloc existe en plusieurs exemplaires dans le HTML**, un par breakpoint, masqués via CSS. Les doublons ne sont pas des éléments distincts. Analyse la mise en page sur le **DOM rendu à chaque largeur**, jamais sur le HTML brut seul.
- **L'écran de chargement masque la page au départ.** Toute capture, mesure ou vidéo doit attendre sa disparition complète. Identifie le signal fiable de fin (élément retiré, `opacity: 0`, classe…).
- **Contenu révélé par interaction** : panier, menu mobile, galerie produit, quantité. Capture-les avec Playwright en interagissant.
- **Images très lourdes** : plusieurs PNG dépassent 3000 px de large. Garde les originaux dans `reference/`, mais sers des versions optimisées dans le site.
- **Textes alternatifs vides** sur toutes les images de l'original. Ne les invente pas pour la fidélité, mais applique la règle de la Phase 9.
- **Incohérences de contenu dans l'original** : titre de page « … - OUTLAW Studio » sur les fiches produits, les pages `/style/*` et `/legal/term` ; texte des conditions qui mentionne « SyndiSwitch » ; « favor » / « flavor » sur `/about`. Reproduis-les telles quelles par fidélité et liste-les dans `docs/LIMITATIONS.md` (section « Contenu à corriger au rebranding »).
- **Liens de remplissage** :
  - l'adresse pointe vers `https://www.google.com/maps` sans lieu ;
  - Instagram (`instagram.com/chanbaovu`) et X (`x.com/chanbaooo`) sont les comptes personnels de l'auteur ;
  - le téléphone est fictif.
  Recense-les tous dans `docs/LINKS.md`.
- **Badge Framer** (« Create a free website with Framer… ») : il appartient à la plateforme, pas au design. Ne le reproduis pas.
- **Ne déclenche jamais d'action réelle sur l'original** :
  - ne soumets aucun formulaire valide : cela enverrait un vrai message à l'auteur ; teste uniquement des cas vides ou invalides ;
  - tu peux ajouter des produits au panier pour l'observer ;
  - n'ouvre jamais le checkout Shopify et ne saisis jamais d'informations de paiement ; relève seulement l'URL cible si elle est lisible dans le DOM.

---

## 2. Règles de travail

1. **Mesurer, jamais deviner.** Toute valeur (couleur, taille, espacement, rayon, ombre, durée, ressort) doit provenir du projet Framer (Étape 0) ou des fichiers d'extraction de `reference/`. Si une valeur a dû être estimée visuellement, note-la dans `docs/LIMITATIONS.md`.
2. **Pas d'outil de résumé pour l'audit.** N'utilise pas WebFetch pour analyser le site : il renvoie un résumé, pas le code source. Utilise `curl` ou des scripts Node/Playwright qui enregistrent les fichiers bruts sur disque. Si `curl` reçoit une page différente (protection, redirection), récupère `page.content()` via Playwright.
3. **Préserve ton contexte.** Le HTML Framer et ses bundles JS sont énormes et minifiés. N'affiche jamais un fichier entier : utilise `rg`/`grep`, `jq`, ou des scripts qui extraient uniquement ce qu'il faut et écrivent le résultat dans un fichier.
4. **Écris tout ce que tu apprends sur disque.** Ton contexte peut être compacté ou réinitialisé ; les fichiers restent.
5. **Ne copie pas le runtime Framer ni le script Framer Commerce.** N'intègre ni les bundles `.mjs`, ni le HTML exporté tel quel, ni le script du plugin. Lis-les pour en extraire valeurs et comportements, puis réimplémente proprement.
6. **N'invente aucun contenu.** Textes, prix, valeurs nutritionnelles, noms : tout vient du site ou du projet Framer. Si un contenu est inaccessible, laisse un marqueur explicite et documente-le.
7. **Aucune déclaration sans preuve.** Une section n'est « terminée » que si sa comparaison existe dans `compare/` et respecte les seuils de la section 12. Une interaction n'est « fonctionnelle » que si un test Playwright la couvre et passe.
8. **Autonomie.** Ne me demande pas de choisir. Décide, consigne la décision et sa raison dans `docs/DECISIONS.md`, avance. Ne t'arrête que pour un blocage externe impossible à contourner (site inaccessible, outil impossible à installer) et décris-le alors précisément.
9. **Regarde ce que tu produis.** Ouvre les images côte à côte que tu génères (tu peux lire les PNG). Un pourcentage de différence ne suffit pas à juger une typographie, un recadrage ou un alignement.
10. **Le projet Framer est en lecture seule.** Via le MCP Framer, tu ne modifies rien, tu ne crées ni branche ni page, tu ne publies rien.

---

## 3. Fichiers de pilotage (à créer en Phase 0)

- `CLAUDE.md` : 15 lignes maximum, avec :
  - les règles de la section 2 ;
  - les breakpoints confirmés ;
  - la stack ;
  - la consigne « Avant toute action, lis docs/PROGRESS.md ».
- `docs/PROGRESS.md` : checklist complète (phases → pages → sections → largeurs). Statuts : `[ ]` à faire, `[~]` en cours, `[x]` validé avec le chemin de la preuve. Mets-la à jour après chaque section.
- `docs/AUDIT.md` et `docs/audit/<page>.md` : résultats de l'audit.
- `docs/ANIMATIONS.md` : tableau de toutes les animations.
- `docs/LINKS.md` : chaque lien de l'original (page, breakpoint, libellé, destination, statut : réel / placeholder / incohérent).
- `docs/DECISIONS.md` et `docs/LIMITATIONS.md`.

---

## 4. Stack (par défaut — ne t'en écarte que pour une raison consignée dans `DECISIONS.md`)

- **Next.js (App Router) + TypeScript + React, en export statique** (`output: "export"`, `images.unoptimized: true`) :
  - une vraie route par page ;
  - les fiches produits et les pages `/style/*` générées via `generateStaticParams` ;
  - métadonnées par page et page 404 native ;
  - déploiement sous forme de dossier statique.
- **`motion`** (motion.dev, successeur de Framer Motion) pour les animations. Framer repose sur ce moteur : les paramètres de ressort (stiffness, damping, mass) et de transition extraits de l'original se réutilisent tels quels.
- **CSS Modules + variables CSS globales** pour les tokens : les valeurs du CSS Framer se transposent directement.
- **Composants interactifs écrits sur mesure** (loader, tickers, marquees, titres animés, galerie produit, panier) avec `motion`. N'ajoute Embla ou Swiper que si l'audit révèle un vrai carrousel à glisser.
- **Pas de Lenis ni de GSAP par défaut** : ajoute un défilement adouci uniquement si l'audit prouve que l'original en a un.
- **Panier** : un `CartProvider` React persisté en `localStorage`. Le paiement passe par l'API Storefront de Shopify (`cartCreate` / `cartLinesAdd`, puis redirection vers `checkoutUrl`) uniquement si les variables suivantes sont définies :
  - `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` ;
  - `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`.

  Sans elles, le bouton de paiement affiche un état « boutique non connectée » clair et ne simule jamais un paiement réussi.
- **Outils de vérification** (devDependencies) : `playwright`, `pixelmatch`, `pngjs`, `sharp`. `ffmpeg` s'il est disponible, pour extraire des images des vidéos.

---

## 5. Arborescence

```text
reference/                        # tout ce qui vient de l'original (jamais modifié à la main)
  framer-project/                 # exports lus via le MCP Framer (Étape 0)
  html/                           # HTML brut de chaque page
  css/                            # CSS extrait
  dom/<page>/<largeur>.html       # DOM rendu après chargement, défilement et interactions
  geometry/<page>/<largeur>.json  # positions + styles calculés
  screenshots/<page>/<largeur>.png
  videos/
  framer/                         # tokens.json, animations.json, js/ (modules téléchargés)
  sections.json                   # correspondance sections original ↔ clone
scripts/                          # extraction, téléchargement, captures, comparaison
public/assets/
  images/{loader,hero,home,about,team,products,contact,decor}/
  icons/ logos/ fonts/ videos/
  manifest.json
src/app/                          # routes (mêmes chemins que l'original)
src/components/                   # composants partagés
src/sections/                     # sections, par page
src/cart/                         # CartProvider, tiroir/panneau, client Shopify
src/styles/                       # tokens.css, globals.css
src/data/                         # products.ts, categories.ts, team.ts, content.ts, site.config.ts
tests/                            # Playwright
compare/                          # original | clone | diff + report.md
docs/
```

---

## Phase 0 — Mise en place

1. Initialise le projet Next.js (dernière version stable), installe `motion` et les outils de vérification, puis lance `npx playwright install chromium`.
2. Crée les fichiers de pilotage de la section 3 et remplis `PROGRESS.md` avec toutes les étapes de ce document.
3. Ajoute les scripts npm : `extract`, `assets`, `shots:ref`, `shots:clone`, `compare`, `test:e2e`.
4. Vérifie si des outils MCP Framer sont disponibles dans cette session. Si oui, passe par l'Étape 0. Sinon, note-le dans `DECISIONS.md` et commence directement à l'Étape A.

---

## Phase 1 — Capture de la référence (scriptée et rejouable)

Chaque étape produit des fichiers. Écris les scripts dans `scripts/` pour pouvoir les relancer à tout moment. Si tu disposes de sous-agents, tu peux confier l'audit de chaque page à un sous-agent qui écrit dans `docs/audit/<page>.md`, pour économiser ton propre contexte.

### Étape 0 — Projet Framer remixé (source prioritaire, si le MCP est connecté)

Le propriétaire de ce projet détient la licence du template et a remixé le projet dans son compte Framer. Le serveur MCP officiel de Framer (`https://mcp.framer.com/mcp`) donne accès au canevas, aux composants, aux réglages du projet et au CMS.

En **lecture seule** :
- Exporte dans `reference/framer-project/` :
  - la liste des pages ;
  - les breakpoints et leurs largeurs ;
  - les styles de couleur et de texte ;
  - les composants et leurs variantes ;
  - les collections CMS complètes : produits avec descriptions, valeurs nutritionnelles, prix barrés et images ; catégories.
- Relève tout ce que l'outil expose sur les effets, animations, survols et réglages de mise en page.
- Ce que le MCP ne fournit pas (Framer ne documente pas l'accès aux animations ni aux propriétés fines des calques) s'extrait du site publié aux étapes suivantes.
- En cas d'écart entre le projet remixé et le site publié, **le site publié fait foi** (le remix peut dater d'une autre version) : note l'écart dans `LIMITATIONS.md`.

### Étape A — HTML brut

Télécharge avec `curl -L` le HTML de chaque route du paragraphe 1.2, plus une URL inexistante (404). Récupère aussi `sitemap.xml`, `robots.txt`, le favicon et l'image Open Graph (`2VMFjDKo0pPET1sS97FYkxpirII.png`).

### Étape B — Texte complet

Chaque page déclare un index de recherche JSON (`<meta name="framer-search-index" …>` → `framerusercontent.com/sites/…/searchIndex-*.json`). Télécharge-le : il contient le texte des pages et permet de vérifier qu'aucun texte ne manque.

### Étape C — Tokens et typographies

Depuis les `<style>` du HTML, croisés avec l'Étape 0 :
- Toutes les variables CSS (couleurs `--token-*`, etc.) → `reference/framer/tokens.json`, puis `src/styles/tokens.css`.
- Toutes les `@media` → breakpoints confirmés. Si le paragraphe 1.3 de ce fichier se trompe, corrige-le ainsi que `CLAUDE.md`.
- Tous les `@font-face` (famille, graisse, style, URL). Télécharge chaque fichier de police dans `public/assets/fonts/` et auto-héberge-les. Note la licence de chaque police (Google Fonts = OFL ; police commerciale = à signaler).
- Les styles de texte (taille, graisse, interligne, espacement des lettres, casse) de chaque niveau de titre et de paragraphe, **par breakpoint**.

### Étape D — DOM rendu et géométrie

Script Playwright, pour chaque page et chaque largeur des listes A et B (Phase 6) :
1. Ouvre la page (`deviceScaleFactor: 1`), attends `networkidle`, `document.fonts.ready` et **la fin de l'écran de chargement**.
2. Fais défiler toute la page par pas d'environ 400 px (pause d'environ 150 ms) pour déclencher le chargement différé et les animations d'apparition. Remonte en haut, puis attends environ 2,5 s.
3. Enregistre le DOM rendu.
4. Exporte en JSON chaque élément visible qui porte du texte, une image, un `data-framer-name`, un lien ou un bouton, avec :
   - son sélecteur, son `data-framer-name` et son texte (tronqué) ;
   - son `getBoundingClientRect()` en coordonnées de page ;
   - ses styles calculés utiles : font-family, font-size, font-weight, line-height, letter-spacing, text-transform, color, background-color, background-image, border, border-radius, box-shadow, padding, gap, opacity, transform, object-fit, object-position, position, z-index.
5. Capture pleine page dans `reference/screenshots/<page>/<largeur>.png`.

### Étape E — Interactions

Avec Playwright, en enregistrant DOM + captures de chaque état :
- **Écran de chargement** :
  - durée totale, progression du compteur (linéaire ou non), animation des lettres et de l'image, sortie ;
  - affichage sur chaque page, à chaque navigation interne, après rechargement, en nouvel onglet ;
  - stockage éventuel (`sessionStorage`, `localStorage`, cookie).
- **Header** : comportement au défilement (fixe ? masqué en descendant ? fond qui change ?), version mobile (menu burger ? animation d'ouverture ?), survols.
- **Panier** :
  - ajoute un produit depuis une fiche (avec quantité 1, puis 3) ;
  - observe le compteur « Cart (n) », l'ouverture éventuelle d'un tiroir ou panneau, son contenu (image, nom, prix, quantité modifiable, suppression, sous-total, bouton de paiement et son libellé), ses animations ;
  - note si le panier survit à un rechargement et à un changement de page.
  - Ne va jamais jusqu'au checkout (paragraphe 1.5).
- **Bouton « Bite Now »** : mène-t-il à la fiche produit ou ajoute-t-il directement au panier ? Note aussi son survol.
- **Fiche produit** : galerie (miniatures, glisser, flèches, défilement synchronisé ?), sélecteur de quantité (bornes min/max), état du bouton pendant l'ajout.
- **Filtres boutique** : état actif, survol, transition entre les pages.
- **Titres et mots animés** (« Happy bite melt yum bite », « Story behind flavor », « Handcrafted for sweet moments ») : mot par mot, lettre par lettre, déclencheur, ordre.
- **Tickers et marquees** : sens, vitesse en px/s, pause au survol ou non, liaison éventuelle à la vitesse de défilement.
- **Survols** : pour chaque bouton, lien, carte produit, membre d'équipe et image, capture avant/après `hover()`. Relève les styles calculés modifiés et la durée de transition. Vérifie s'il existe un curseur personnalisé.
- **Formulaire de contact** : soumets-le vide et avec un email invalide, capture les messages et les états (focus, erreur). Si la validation est celle du navigateur (bulles natives), garde-la. Pour l'état de succès, cherche ses styles dans le CSS/JS ; à défaut, documente l'estimation.
- **Liens** : recense-les tous dans `docs/LINKS.md`.

### Étape F — Animations

Pour chaque animation, combine deux sources :
- **Extraction.** Les éléments animés à l'apparition portent l'attribut `data-framer-appear-id` ; leurs paramètres figurent dans un script JSON intégré au HTML et dans les modules JS de la page (`framerusercontent.com/sites/…/*.mjs`). Télécharge ces modules dans `reference/framer/js/` et cherche avec `rg` : `framer/appear`, `appear-id`, `__framer__`, `whileHover`, `whileInView`, `transition`, `stiffness`, `damping`, `mass`, `duration`, `delay`, `ease`, `repeat`, `speed`, `direction`, `loader`, `progress`. Consigne chaque trouvaille (fichier + extrait court) dans `reference/framer/animations.json`.
- **Observation.** Enregistre des vidéos Playwright (`recordVideo`) à 1440 et 390 px, du tout premier affichage (écran de chargement compris) jusqu'à un défilement lent de chaque page. Extrais des images (`ffmpeg -vf fps=30`) pour mesurer durées, délais, décalages entre éléments, sens et vitesse des défilements.

Résultat dans `docs/ANIMATIONS.md`, une ligne par animation avec ces colonnes :
- élément et page ;
- déclencheur (chargement, entrée dans la vue, défilement, survol, clic, continu) ;
- propriétés de départ → d'arrivée ;
- type (ressort : stiffness/damping/mass, ou durée + courbe) ;
- délai et décalage entre enfants ;
- se rejoue ou non ;
- source (extraite / observée).

### Étape G — Assets

Collecte toutes les URL `framerusercontent.com` des HTML, DOM rendus, CSS (`url(…)`), `srcset`, vidéos, polices et exports de l'Étape 0. Retire les paramètres de requête (`?width=`, `?scale-down-to=`…) pour obtenir le fichier original en pleine résolution.

Télécharge chaque fichier une seule fois, range-le dans le bon dossier sous un nom explicite (ex. `products/velvet-sprinkle-1.png`) et renseigne `public/assets/manifest.json` : URL d'origine, chemin local, dimensions, poids, pages et sections qui l'utilisent.

Le site final ne doit appeler **aucun** domaine Framer ni Framer Commerce.

### Étape H — Données

Construis à partir des Étapes 0, B et E :
- `src/data/products.ts` : slug, nom, catégorie, prix, prix barré, valeurs nutritionnelles, description, images (ordre de la galerie), produits liés affichés, mise en avant sur l'accueil, et un champ `shopifyVariantId` vide ;
- `categories.ts`, `team.ts`, `content.ts` (tous les textes des pages) et `site.config.ts` (liens et coordonnées).

Aucun texte affiché ne doit être écrit en dur dans un composant.

### Étape I — Synthèse

Rédige `docs/AUDIT.md` : pages, sections dans l'ordre, composants partagés, tokens, typographies par breakpoint, grilles et largeurs max, écran de chargement, panier, interactions, animations, liens, assets manquants. Mets `PROGRESS.md` à jour et passe à la Phase 2 sans attendre.

---

## Phase 2 — Fondations

1. `tokens.css` (couleurs, typographies, rayons, ombres, espacements récurrents) et `globals.css` (reset aligné sur le rendu Framer, polices auto-hébergées avec le même `font-display` que l'original).
2. Breakpoints confirmés en constantes partagées entre CSS et TypeScript.
3. `site.config.ts` : valeurs de l'original par défaut, placeholders marqués `// TODO: remplacer`. Pour les deux liens du footer :
   - garde le crédit « DESIGN & CREATED BY MINO » vers le profil Framer de l'auteur ;
   - fais pointer GET TEMPLATE vers la fiche du template (`https://www.framer.com/marketplace/templates/sweet-morels/`) puisque `/get-template` est hors périmètre.
4. Écran de chargement, Header (avec compteur de panier) et Footer, validés aux 4 largeurs de la liste A avant d'aller plus loin.

---

## Phase 3 — Intégration, page par page, section par section

Ordre : Accueil → Boutique (`/framer-commerce` puis `/style/*`) → Fiche produit → About → Contact → Term of Service → 404.

Pour **chaque section**, applique cette boucle :
1. Relis la section dans `docs/audit/<page>.md` et `reference/geometry/`.
2. Implémente-la, avec `data-section="<page>-<section>"` sur son conteneur (utilisé par la comparaison).
3. Compare-la aux 4 largeurs de la liste A (Phase 7).
4. Ouvre les images côte à côte, corrige, recommence jusqu'à atteindre les seuils de la section 12.
5. Coche-la dans `PROGRESS.md` avec le chemin des preuves.

Respecte strictement :
- l'ordre des sections ;
- les textes exacts (ponctuation, majuscules, retours à la ligne visibles) ;
- les images exactes et leurs recadrages (`object-fit`, `object-position`) ;
- la structure propre à chaque breakpoint relevée à l'audit : une section peut changer de composition, pas seulement de taille.

---

## Phase 4 — Interactions (toutes couvertes par les tests de la Phase 8)

- **Écran de chargement** : même progression, même durée, même sortie, même règle d'affichage (première visite, chaque page…) que l'original.
- **Panier** :
  - ajout depuis la fiche avec quantité ; compteur du header mis à jour ;
  - tiroir ou panneau identique à l'original (contenu, modification de quantité, suppression, sous-total, animations) ;
  - persistance identique à l'original ;
  - paiement Shopify si configuré, sinon état « boutique non connectée » (section 4).
- **Bouton « Bite Now »** : même action que l'original.
- **Fiche produit** : galerie, sélecteur de quantité avec les mêmes bornes, produits liés.
- **Filtres** : liens vers `/style/*` avec l'état actif de l'original.
- **Tickers et marquees** : boucle sans saut, même sens et même vitesse que l'original, même comportement au survol, aucun débordement horizontal de la page.
- **Titres et mots animés** : même découpage et même chorégraphie.
- **Formulaire de contact** : mêmes champs, libellés, ordre et types ; validation des champs requis et du format email ; états de chargement, succès et erreur avec les styles de l'original. L'envoi passe par une fonction unique `submitForm()` qui utilise `NEXT_PUBLIC_FORM_ENDPOINT` si la variable existe, sinon simule une réussite après un court délai. N'envoie jamais rien vers les services Framer.
- **Header mobile**, **survols**, **curseur personnalisé** s'il existe, **liens externes** (`target="_blank"` + `rel="noopener"` si l'original ouvre un nouvel onglet).

---

## Phase 5 — Animations

Implémente chaque ligne de `docs/ANIMATIONS.md` avec `motion`, en reprenant les paramètres extraits. Une animation remplacée par un fondu générique est une erreur.

Valide en comparant les vidéos de l'original et du clone aux mêmes instants (images extraites, côte à côte) : durées, délais, décalages, trajectoires. L'écran de chargement et la première seconde après sa sortie méritent une attention particulière : c'est la première impression du site.

Respecte `prefers-reduced-motion` (écran de chargement raccourci, contenus visibles immédiatement, tickers figés) sans modifier l'expérience normale.

---

## Phase 6 — Responsive

- **Liste A — référence, comparaison stricte** : 1440, 1200, 810, 390. Si l'audit révèle d'autres largeurs de conception, ajoute-les.
- **Liste B — contrôle** : 1920, 1280, 1024, 768, 430, 375, 360.
- **Liste C — limites des breakpoints** : chaque seuil confirmé, la largeur juste en dessous et la largeur juste au-dessus.

À chaque largeur :
- même layout que l'original et même comportement des composants (panier compris) ;
- aucun débordement horizontal : `document.documentElement.scrollWidth <= window.innerWidth`, sauf si l'original déborde aussi.

Vérifie aussi le comportement au-delà de 1440 px : contenu centré avec largeur max, ou étiré ?

---

## Phase 7 — Comparaison visuelle (obligatoire)

Script `scripts/compare.mjs` :
1. **Mêmes conditions de capture** pour l'original et le clone :
   - même navigateur, même largeur, `deviceScaleFactor: 1` ;
   - attente de la fin de l'écran de chargement ;
   - défilement complet préalable ;
   - attente des polices et des animations d'apparition.
2. **Masque** les zones en mouvement continu (tickers, marquees, boucles) pour les captures statiques ; compare-les séparément via les vidéos.
3. Compare en pleine page **et** par section : `data-section` côté clone, `data-framer-name` ou repère textuel côté original. Stocke la correspondance dans `reference/sections.json`.
4. Si les tailles diffèrent, consigne l'écart de hauteur (c'est une erreur à corriger), puis compare la zone commune.
5. Calcule le pourcentage de pixels différents avec `pixelmatch` (threshold 0.1).
6. Génère une image `original | clone | diff` par cas dans `compare/<page>/<largeur>/<section>.png`.
7. Compare les géométries : rapproche les éléments de `reference/geometry` de ceux du clone (même texte ou même image) et liste les écarts de position, de taille et de style au-delà des tolérances.
8. Compare aussi l'écran de chargement et le panier ouvert (après ajout d'un produit), aux 4 largeurs.
9. Écris `compare/report.md` : tableau page × largeur × section avec % de différence, écart de hauteur, écarts géométriques, statut OK/KO.

Pour les fiches produits et les pages `/style/*`, compare une page de chaque type aux 4 largeurs, puis toutes les autres à 1440 et 390.

Itère jusqu'à ce que toutes les lignes soient OK. Si un écart résiduel est inévitable (rendu des polices, contenu dynamique), explique-le dans `docs/LIMITATIONS.md`, image à l'appui.

---

## Phase 8 — Tests fonctionnels (Playwright, dans `tests/`)

Au minimum :
- **Navigation**
  - Chaque lien interne mène à la bonne page ; logo → accueil.
  - Les 6 fiches produits et les 3 pages `/style/*` existent ; chaque filtre affiche exactement les bons produits.
  - Une URL inconnue mène à la 404 personnalisée.
  - Les liens externes sont présents et conformes à `site.config.ts`.
- **Écran de chargement** : apparaît et disparaît selon la règle relevée à l'audit, sans bloquer la page.
- **Panier**
  - Ajout avec quantité, compteur à jour, modification, suppression, sous-total exact, persistance.
  - Sans configuration Shopify : état « boutique non connectée » au paiement.
  - Avec configuration Shopify : appel `cartCreate` simulé (requête interceptée), redirection vers `checkoutUrl`.
- **Fiche produit** : galerie, bornes du sélecteur de quantité, produits liés.
- **Formulaire de contact** : champs requis, email invalide, état de chargement, succès, erreur (simulée).
- **Header mobile** : ouverture, fermeture, navigation.
- **Hygiène réseau et console** : aucune erreur console, aucune requête en échec, aucun appel à un domaine Framer ou Framer Commerce.
- **Responsive** : aucun débordement horizontal aux largeurs des listes A, B et C.
- **Accessibilité** : navigation complète au clavier (ordre de tabulation logique, focus visible), panier compris ; `prefers-reduced-motion` respecté.

---

## Phase 9 — Qualité

- **Sémantique** : HTML sémantique, un H1 par page, hiérarchie de titres correcte.
- **Textes alternatifs** : ceux de l'original sont vides. Écris des textes alternatifs factuels pour les images porteuses de sens (produits, équipe) et `alt=""` pour les images décoratives. Consigne ce choix dans `DECISIONS.md`.
- **Métadonnées** : title, description et Open Graph repris de chaque page.
- **Images** : formats modernes (AVIF/WebP) en plusieurs tailles, dimensions explicites, chargement différé hors écran. Les PNG de plus de 3000 px ne doivent jamais être servis tels quels.
- **Préparation du rebranding** : textes, produits, coordonnées et couleurs uniquement dans `src/data/` et `tokens.css`.
- **Build et performance** :
  - aucune dépendance inutile ;
  - `npm run build` sans erreur ;
  - score Lighthouse visé d'au moins 90 en performance et en accessibilité sur l'accueil (desktop et mobile), écran de chargement compris.

---

## 10. Cadre d'utilisation

Le template est un produit payant de Mino Area. Le propriétaire de ce projet en a acheté la licence **Single-Use** du Framer Marketplace :
- **Autorisé** : modifier le contenu et l'utiliser à des fins commerciales, pour **un seul** site final.
- **Interdit** :
  - le revendre, le redistribuer ou le partager ;
  - s'en servir pour créer des templates concurrents ;
  - l'utiliser pour un second projet ;
  - retirer ou modifier les mentions de propriété.

En conséquence :
- conserve le crédit « DESIGN & CREATED BY MINO » dans le footer ;
- cite le template et son auteur dans le `README.md` ;
- ne publie pas ce code sous forme de template, de dépôt public ou de kit réutilisable ;
- n'intègre aucun élément de la page `/get-template`.

---

## 11. Livrables

- Projet exécutable : `npm install`, `npm run dev`, `npm run build` (sortie statique dans `out/`).
- `README.md` : installation, lancement, scripts de vérification, configuration (`site.config.ts`, `NEXT_PUBLIC_FORM_ENDPOINT`, variables Shopify), source du template et licence.
- `docs/RAPPORT.md` :
  1. Pages reproduites, avec liens vers leurs comparaisons.
  2. Stack, raison de chaque choix, dépendances installées.
  3. Ce qui vient du projet Framer (Étape 0) et ce qui vient du site publié.
  4. Assets récupérés (renvoi au manifest) et assets manquants.
  5. Animations reproduites (renvoi à `ANIMATIONS.md`) et statut de validation de chacune.
  6. Interactions implémentées et tests qui les couvrent.
  7. Résultats des tests Playwright et résumé chiffré de `compare/report.md`.
  8. Différences restantes, avec images.
  9. Fonctionnalités nécessitant un service externe : paiement Shopify, envoi du formulaire.
  10. Liens placeholders et contenus à corriger au rebranding.
  11. Limitations rencontrées.

---

## 12. Critères d'acceptation (mesurables)

La mission n'est terminée que si :

- [ ] Toutes les routes du paragraphe 1.2 existent (dont la 404, sans `/get-template`), avec toutes leurs sections, dans l'ordre.
- [ ] Aux 4 largeurs de la liste A, pour chaque section : différence de pixels ≤ 3 % (zones animées masquées) et écart de hauteur ≤ 4 px.
- [ ] Titres, images et boutons : écart de position et de taille ≤ 4 px ; couleurs et familles de police identiques.
- [ ] Hauteur pleine page de chaque page à ± 1 % de l'original aux largeurs de la liste A.
- [ ] Listes B et C : même layout que l'original, aucun débordement horizontal.
- [ ] Écran de chargement et panier ouvert conformes à l'original (comparaison visuelle et vidéo).
- [ ] Chaque ligne de `ANIMATIONS.md` implémentée et validée par comparaison vidéo.
- [ ] Tous les tests Playwright passent ; aucune erreur console ; aucun appel à un domaine Framer ou Framer Commerce.
- [ ] `npm run build` réussit.
- [ ] `docs/RAPPORT.md` est complet et chaque affirmation renvoie à une preuve (capture, rapport ou test).

Un critère non atteint ne se coche pas : explique pourquoi dans `docs/LIMITATIONS.md` et dans le rapport.

---

## 13. Démarrage

Commence maintenant par la Phase 0, puis enchaîne les phases dans l'ordre. Après chaque phase, mets à jour `docs/PROGRESS.md` et continue sans attendre de validation.
