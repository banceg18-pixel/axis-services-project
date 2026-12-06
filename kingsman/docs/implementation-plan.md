# Plan d'implémentation

## 1. Ce qui sera construit

| Route | Contenu | Indexée |
|---|---|---|
| `/` | Landing Kingsman (15 sections, cf. `art-direction.md §4`) | oui |
| `/reference/` | Reproduction structurelle de quad.medvi.org avec contenus et visuels **neutres** (aucun actif MEDVi) — outil de comparaison, à supprimer avant mise en ligne | non (`noindex`) |
| `/mentions-legales/`, `/confidentialite/`, `/conditions-de-vente/` | Pages légales provisoires (gabarit + champs à compléter) | oui |
| `/404` | Page d'erreur à la charte | non |

**Format : une page longue + pages satellites.** La référence est une landing unique dont tous les liens sont des ancres ; c'est aussi le format adapté à un produit unique vendu par messagerie. Les pages légales sont séparées pour rester lisibles et indexables.

## 2. Choix techniques

| Besoin | Choix | Justification | Écarté |
|---|---|---|---|
| Rendu, routes, SEO | **Next.js 15 (App Router) en export statique** + React 19 | HTML pré-rendu par route (SEO, LCP), métadonnées typées, hébergeable sur n'importe quel serveur statique ou CDN | Vite SPA (pas de pré-rendu) ; Astro (aussi valable, mais moins familier pour l'équipe React qui reprendra le code) |
| Typage | **TypeScript strict** | Contenu centralisé typé : un placeholder manquant casse la compilation | — |
| Styles | **CSS Modules** + variables CSS (tokens) | Composition sur mesure, thèmes par `data-theme`, aucun runtime | Tailwind (la direction est très spécifique ; les classes utilitaires n'apportent rien ici) |
| Animations (timelines, scroll) | **GSAP 3 + ScrollTrigger + SplitText** via `@gsap/react` (`useGSAP` = nettoyage automatique) | Contrôle précis des courbes mesurées, `scrub`, `matchMedia` pour mobile / mouvement réduit ; toutes les extensions sont gratuites depuis 3.13 | Motion for React : doublon avec GSAP → un seul moteur |
| Défilement | **Natif** | Comme la référence ; meilleur pour l'accessibilité et le mobile | Lenis |
| 3D / shader | **WebGL 1 brut** (un fragment shader) | Un seul effet plein écran : Three.js (≈ 150 Ko) serait disproportionné | Three.js / R3F |
| Particules | **Canvas 2D** | ≤ 220 points, inutile de monter un contexte WebGL | — |
| Images | **sharp** (script) → AVIF + WebP, 3–4 largeurs, sans agrandissement | Export statique : pas d'optimiseur serveur ; contrôle total des poids | `next/image` en mode serveur |
| Détourage | **Python** (Pillow + NumPy + SciPy) | Clé chromatique + polygone mesuré : alpha seulement, aucun pixel modifié | Suppression d'arrière-plan par IA (modèle lourd, risque d'altérer les bords du logo) |
| Tests | **Playwright** + ESLint + `tsc` + Lighthouse (CLI) | Parcours, captures comparatives, console, réseau, viewports, mouvement réduit | — |

### Responsabilités (aucune propriété animée par deux moteurs)

| Responsabilité | Outil |
|---|---|
| Entrées au chargement, timelines, interactions de la pile | GSAP |
| Animations liées au scroll et déclencheurs d'entrée | GSAP ScrollTrigger |
| Survols, focus, marquees en boucle | CSS |
| Thème de la navbar | ScrollTrigger → attribut `data-theme` → transition CSS (GSAP ne touche pas ces propriétés) |
| Satin | WebGL (canvas dédié) |
| Braises | Canvas 2D |
| État (ordre des cartes, carte retournée, menu ouvert) | `useState` / `useReducer` locaux |
| Navigation | Ancres natives + `scroll-margin-top` |
| Chargement des ressources | `<picture>` + `srcset`/`sizes`, `fetchpriority="high"` pour le hero, `loading="lazy"` ailleurs ; polices via `next/font` (auto-hébergées, `display: swap`) |

## 3. Architecture

```
src/
  app/                    routes (layout, page, reference/, pages légales, not-found)
  content/                kingsman.ts, reference.ts, types.ts  ← TOUS les textes
  components/ui/          Button, Picture, Icon, Eyebrow, SplitHeading, ZigzagEdge…
  components/layout/      Navbar, MobileMenu, StickyCta, Footer, AgeNotice
  sections/               Hero, Marquee, Intro, StackRotator, Numbers, Features,
                          FullBleed, Ritual(Chart), Pricing, Steps, Testimonials, FinalCta
  animations/             hooks GSAP partagés (useReveal, useParallax, registre GSAP)
  gfx/                    satin (WebGL), embers (canvas), seal (intro)
  styles/                 tokens.css, globals.css
scripts/                  cutouts.py, build-images.mjs
assets-src/               originaux client + détourages générés
public/media/             variantes optimisées (générées)
tests/                    e2e (Playwright), visuel (captures comparatives)
docs/                     analyse, inventaire, plan, DA, rapports
```

Chaque section reçoit son contenu en props depuis `src/content/*` ; la même section sert la reproduction (`/reference`) et la version Kingsman, le thème étant porté par `data-theme` et les effets propres à Kingsman activés par props (`satin`, `tear`, `embers`…).

## 4. Ordre de réalisation

1. Socle : Next.js, TypeScript strict, ESLint, tokens, polices, layout, registre GSAP.
2. Pipeline d'images : détourages → variantes AVIF/WebP + manifeste typé.
3. Composants d'interface (bouton pilule à pastille, `Picture`, titre découpé, bord zigzag).
4. **Reproduction** : sections dans l'ordre de la page avec le thème « reference » et le contenu neutre → `/reference`.
5. Comparaison 1440 et 390 avec les captures de la référence ; correction des écarts majeurs.
6. **Kingsman** : thème, contenu, effets K1–K16, adaptation mobile.
7. Pages légales, 404, métadonnées, `robots.txt`, `sitemap.xml`, favicon (écu).
8. Tests et corrections (§5), rapport.

## 5. Vérification

| Contrôle | Outil | Critère |
|---|---|---|
| Compilation | `next build` (export) | 0 erreur |
| Types / lint | `tsc --noEmit`, `next lint` | 0 erreur, aucune règle désactivée |
| Parcours | Playwright : ancres, menu mobile (clavier + Échap), pile (flèches, clavier, swipe), retournement, CTA (liens `wa.me`/`tel:` valides), pages légales, 404 | tous verts |
| Console / réseau | Playwright : écoute `console.error`, `pageerror`, réponses ≥ 400 | aucune |
| Images | toutes les `<img>` ont `naturalWidth > 0` après défilement complet | 100 % |
| Responsive | 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 : pas de débordement horizontal (`scrollWidth ≤ innerWidth`), captures | aucun débordement |
| Mouvement réduit | `reducedMotion: 'reduce'` : contenu visible, pas de canvas | OK |
| Accessibilité | axe-core (via Playwright) + contrôle clavier | 0 violation sérieuse/critique |
| Performance | Lighthouse mobile et desktop sur `/` | objectif ≥ 90 dans les 4 catégories ; écarts documentés |
| Fidélité | captures `/reference` vs référence (mêmes viewports / positions) | écarts listés dans `test-report.md` |
