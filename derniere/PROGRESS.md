# PROGRESS — Réplique Comptoir de l'Or

> Mémoire de travail persistante (MISSION §0.2). Mise à jour après chaque étape
> significative. Relire ce fichier + `registry/` + `docs/` au début de chaque reprise.

**Source :** https://www.comptoirdelor.be/ (FR uniquement ; NL = domaine séparé goudwisselkantoor.nl, hors périmètre)
**Stack :** Next.js 15.5.4 (App Router) · React 19.1.1 · TypeScript strict · CSS Modules · Vitest · Playwright

---

## Phase en cours

**Phase 5 — Tests & finalisation** : suites vertes (unit, E2E Chromium+WebKit, a11y, visuel), build OK, audit:refs = 0. Rapport final rédigé.

## Prochaine action précise

Résiduel : brancher les implémentations WordPress (`WordPressRestSource`) et fournisseurs réels (prix/paiement/email) — préparés mais non connectés (mode local). Débloquer Firefox sur l'environnement cible. Enrichir la couverture des tests visuels si souhaité.

---

## Compteurs

| Métrique | Valeur |
|---|---|
| Pages découvertes (sitemap) | 516 |
| Pages crawlées | 516 |
| Pages répliquées (routes) | ~465 statiques (home, 203 contenu, 48 actus, 190 bureaux, 22 provinces, contact, estimation, RDV, faq) |
| Assets découverts (crawl) | 2171 distincts |
| Assets localisés (manifest) | 711 (SHA-256 + dédup) |
| Doublons dédupliqués | 95 |
| Échecs téléchargement (cassés côté source) | 7 (documentés) |
| Références domaine source (code + build) | 0 (audit:refs vert) |
| Passes récursives | 1 (audit vert dès la 1re passe grâce à la localisation à l'extraction) |
| Workflows identifiés | RDV (cœur), contact, newsletter, locator, estimation→RDV ; achat = webshop externe ; change = arrêté |
| Workflows implémentés | RDV (machine à états 3 étapes), contact, newsletter, locator (statut ouvert/fermé live) |
| Build production | ✅ OK (exit 0), ~465 routes SSG |
| Tests exécutés / réussis / échoués / ignorés | 285 / 281 / 0 / 4 (skips conditionnels drawer mobile) |
| — dont unitaires | 22 / 22 |
| — dont E2E (Chromium+WebKit × desktop/tablette/mobile) | 232 / 228 / 0 / 4 |
| — dont a11y (axe) | 16 / 16 |
| — dont visuels | 15 / 15 |
| Statique | typecheck ✅ · lint ✅ · audit:refs ✅ (code+build) |
| Bugs trouvés / corrigés pendant les tests | 8 / 8 (favicon, bannière cookies, liens morts, z-index drawer, débordements mobiles, contraste a11y, chemins visuels, images absentes) |

---

## Journal des jalons

- **2026-09-26** — Reconnaissance source : WordPress + WPML + WP Rocket, thème custom `gwk-styleguide` (Swiper 11, Fancybox 5, Google Maps, Sentry, LazyBlocks). WP REST API = 401 (non utilisable). 516 pages FR au sitemap. Tokens de design + palette extraits. Polices Interstate + gwk-icons téléchargées. Scaffold Next.js opérationnel (typecheck OK, dev server HTTP 200).

## Bugs ouverts

_(aucun pour l'instant)_

## Bugs corrigés

_(aucun pour l'instant)_
