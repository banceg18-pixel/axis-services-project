# wordpress-mapping — Correspondance WordPress Headless (MISSION §34.5)

Le site source est **WordPress + WPML + Gutenberg/LazyBlocks**. Cette réplique est
architecturée pour être branchée à WordPress Headless via `ContentSource`
(`CONTENT_SOURCE=local|wp-rest|wpgraphql`). Les composants consomment des **types
du domaine** (`types/content.ts`) ; des mappers (à implémenter dans `lib/content/`)
convertiront les réponses WP en ces types. Toute donnée externe sera validée (zod)
à la frontière.

## Types de contenu

| Route locale | Type WP recommandé | Taxonomies | Champs (ACF) | Source de données actuelle |
|---|---|---|---|---|
| `/` (accueil) | Page (blocs flexibles) | — | sections (hero, services, texte, locaties, actus) | composée en dur (structure) + données dynamiques |
| `/[...slug]` (pages contenu) | **Page** | — | `pagina-header` (titre, intro, image), corps (blocs) | `content/pages.json` |
| `/actualites/`, `/actualites/[slug]` | **Post** (article) | catégorie, étiquette | image à la une, extrait, date | `content/news.json` |
| `/bureaux/`, `/bureaux/[slug]` | **CPT `bureau`** | `province` (taxonomie) | adresse, cp, ville, pays, tél, lat, lon, horaires, vignette | `content/locations.json` |
| `/province/[slug]` | Taxonomie `province` (archive) | — | — | dérivé de `locations.json` |
| `/faq/`, `/faq/[q]` | **CPT `faq`** ou Post | catégorie FAQ | question, réponse | `content/pages.json` (préfixe `/faq/`) |
| Pages légales | Page | — | corps | `content/pages.json` |

## Blocs (LazyBlocks du source → composants React)

| Bloc source | Composant | Champs |
|---|---|---|
| `pagina-header` | `components/blocks/PageHeader` | titre, intro, image, fil d'Ariane |
| `tekstblok` / `tekstblok-met-media` | `components/blocks/RichText` (+ TextMedia à venir) | HTML, image, côté média |
| `diensten-overzicht` | `components/blocks/ServiceChooser` | liste de services (icône, libellé, lien) |
| `locaties` | `features/location-finder/LocationFinder` | (données bureaux) |
| `laatste-nieuws` | `components/blocks/LatestNews` | limite |
| `formulier` | `features/contact` / `features/appointment` | id de formulaire |

Le rendu du HTML CMS est **assaini** (liste blanche), les **liens internes
localisés**, les **images** passées par le composant d'image / chemins locaux, les
domaines d'images autorisés configurés par variable d'env (`NEXT_PUBLIC_WP_IMAGE_HOSTS`,
jamais en dur — §34.6).

## Menus & réglages globaux

- **Emplacements de menu** : `primary` (méga-menu), `footer`, `language` → `content/navigation.ts` (à mapper sur les menus WP).
- **Page d'options (réglages globaux)** : identité, coordonnées, réseaux sociaux, footer, note d'avis → `config/site.ts` (à mapper sur une page d'options ACF).

## Multilingue (WPML)

Le source expose FR (comptoirdelor.be) et NL (domaine distinct goudwisselkantoor.nl).
Périmètre = FR. Architecture prête pour `hreflang` / champ de langue si extension à d'autres langues.

## e-commerce

L'achat est délégué au **webshop externe** `shop-comptoirdelor.be` (pas de WooCommerce
sur le site principal). Les CTA d'achat pointent vers ce webshop.

## Revalidation & prévisualisation (§34.7)

Prévu : ISR/durée de revalidation par type de contenu, endpoint de revalidation à la
demande protégé par `REVALIDATE_SECRET` (webhook WP), Draft Mode, repli propre si WP
indisponible. `next.config.mjs` gère déjà `remotePatterns` par variable d'env.
