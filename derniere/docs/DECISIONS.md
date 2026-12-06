# DECISIONS — Journal des décisions techniques

> MISSION §0. Chaque décision non évidente : contexte, options, choix, raison.

## Technologie du site source (inventaire — MISSION §5, §23)

| Élément | Constat |
|---|---|
| CMS | WordPress |
| Multilingue | WPML 4.9.7 — FR sur comptoirdelor.be, **NL sur un domaine distinct** (goudwisselkantoor.nl). Périmètre = FR uniquement. |
| Optimisation | WP Rocket 3.23 (CSS combiné/minifié, JS différé, lazy-load, critical CSS inline) |
| CDN | BunnyCDN |
| Thème | Custom `goudwisselkantoor/ferrari/gwk-styleguide` |
| Constructeur de contenu | Gutenberg + **LazyBlocks** (blocs custom : `pagina-header`, `tekstblok-met-media`, `locaties`, `laatste-nieuws`, `formulier`, `diensten-overzicht`, …) |
| Sliders | Swiper 11.0.5 |
| Lightbox | Fancybox 5.0.0 |
| Cartes | Google Maps JS API + marker-cluster (locator 175+ bureaux) |
| Cours des métaux | script custom `goldrush.js` |
| Erreurs | Sentry (js-de.sentry-cdn.com) |
| Police | Interstate (Light/Regular/Bold/Black, auto-hébergée) + icon font `gwk-icons` |

### Identifiants / traceurs tiers à NE PAS réutiliser (MISSION §23)
- Sentry DSN (`js-de.sentry-cdn.com/a06956f01f7b35fc9cdc06ae7a20b432`) → `NEXT_PUBLIC_SENTRY_DSN` (vide par défaut).
- Google Maps API key → `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (vide par défaut, état de repli propre).
- Google Analytics / GTM / pixels éventuels → à inventorier au crawl, variables d'env dédiées.

## Décisions de la réplique

### D1 — Gestionnaire de paquets : **npm** (au lieu de pnpm)
- Contexte : pnpm recommandé par la mission mais absent de l'environnement.
- Choix : npm (déjà présent, fiable). Corepack/pnpm ajouterait une friction sans bénéfice ici.

### D2 — Stratégie CSS : **CSS Modules + tokens** (pas de Tailwind)
- Contexte : le site source repose sur un CSS custom sémantique (classes `gwk-blauw`, `diensten-icoon`…), pas d'utilitaires Tailwind dans le markup (même si les breakpoints suivent l'échelle Tailwind).
- Choix : reproduire via CSS Modules par composant + `styles/tokens.css` (valeurs EXACTES du source). Meilleure fidélité, pas de mélange d'approches (MISSION §3, §11, §14).

### D3 — Contenu : **scraping du rendu HTML** (WP REST API indisponible)
- Contexte : `/wp-json/` renvoie 401. Interdiction de contourner (MISSION §5).
- Choix : crawler Playwright/HTTP (respect robots.txt, cache), extraction du contenu vers `content/*.json`. Le rendu navigateur reste la référence visuelle.

### D4 — Police Interstate : auto-hébergée localement pour la fidélité de dev
- Interstate est une police **commerciale** (non librement redistribuable). Fichiers woff/woff2 récupérés depuis le serveur source pour la fidélité en développement.
- ⚠️ Licence à vérifier/remplacer avant production → voir `docs/KNOWN-LIMITATIONS.md`.
- Police de repli aux métriques ajustées (`size-adjust`, `ascent-override`) pour limiter le CLS (MISSION §13).

### D5 — Routes dynamiques pour les contenus templatés (MISSION §30)
- `bureaux/[slug]` (190), `actualités/[slug]` (48), produits `acheter/**`, pages de vente `vendre/**`, `faq`, `province/[slug]` → templates + couche de données, pas de page codée à la main par contenu.

### D6 — Cadence de crawl
- robots.txt : `Crawl-delay: 20`. La mission §5 préconise 500 ms–1 s. Compromis retenu : **~1,5 s** entre requêtes, concurrence 1, **cache local** systématique (jamais de retéléchargement). Respecte l'esprit de politesse sans rendre le crawl impraticable sur 516 pages.
