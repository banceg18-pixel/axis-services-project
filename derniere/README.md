# Réplique frontend — Comptoir de l'Or

Réplique frontend **fidèle, autonome et testée** du site https://www.comptoirdelor.be/,
architecturée comme un **template WordPress Headless** (Next.js App Router + TypeScript).

> ⚠️ **Base de développement et de référence.** La marque, les logos, les contenus et
> les mentions légales appartiennent à leur titulaire. Voir
> [`docs/KNOWN-LIMITATIONS.md`](docs/KNOWN-LIMITATIONS.md) → « Avant mise en production ».
> Hors production, le site est en `noindex, nofollow`.

## Prérequis
- Node.js LTS (testé sur Node 24)
- npm 11+

## Installation
```bash
npm install
cp .env.example .env.local   # puis ajuster les variables
```

## Variables d'environnement
Voir [`.env.example`](.env.example). Points clés :
- `NEXT_PUBLIC_SITE_URL` — URL publique (canonical, OG, sitemap).
- `ALLOW_INDEXING` — `true` uniquement en production.
- `CONTENT_SOURCE` — `local` (défaut, données de `content/`) · `wp-rest` · `wpgraphql`.
- `PRICE_PROVIDER` / `PAYMENT_PROVIDER` / `MAIL_PROVIDER` — `mock` / `outbox` en local.
- Clés tierces (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_SENTRY_DSN`) — vides par défaut.

## Scripts
| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |
| `npm run crawl` | Explore la source → `registry/routes.json` + `.source-snapshots/` |
| `npm run assets:sync` | Télécharge, hache (SHA-256), déduplique → `registry/assets-manifest.json` (idempotent) |
| `npm run audit:refs` | Recherche toute référence au domaine source (échoue si trouvée) |
| `npm run test:unit` | Tests unitaires (Vitest) |
| `npm run test:e2e` | Tests E2E (Playwright, matrice d'appareils) |
| `npm run test:visual` | Comparaison visuelle source/local |
| `npm run test:a11y` | Accessibilité (axe-core) |
| `npm run verify` | lint + typecheck + test:unit + build + audit:refs + test:e2e + test:visual + test:a11y |

> **Firefox** : dans certains environnements Windows, Firefox ne se lance pas
> (`spawn UNKNOWN`). Exécuter alors `SKIP_FIREFOX=1 npm run verify` (Chromium +
> WebKit couvrent Blink + WebKit/Safari). Voir `docs/KNOWN-LIMITATIONS.md` (L6).

## Mode local (mock) → mode WordPress
Le frontend consomme une interface `ContentSource` (voir `lib/content/`). En local,
`LocalContentSource` lit `content/*.json`. Pour brancher WordPress, passer
`CONTENT_SOURCE=wp-rest` (ou `wpgraphql`) et renseigner `WORDPRESS_API_URL`. Les
composants ne consomment jamais la forme brute WordPress : des mappers convertissent
les réponses en types du domaine (`types/`). Voir [`docs/wordpress-mapping.md`](docs/wordpress-mapping.md).

## Structure
Voir l'arborescence dans [`MISSION.md`](MISSION.md) §4. Registres dans `registry/`,
documentation dans `docs/`, données de référence dans `content/`.

## État d'avancement
Voir [`PROGRESS.md`](PROGRESS.md).
