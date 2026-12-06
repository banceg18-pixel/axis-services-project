# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-04 | Target = https://sarofinance.framer.website/ only. Generator meta: `Framer b01dfd3`. Site id `52gka2sXpASKg9F893L2tD`. | MISSION §SITE CIBLE |
| 2026-12-04 | Out of scope: Framer badge, template design-system page and guide. Badge masked by injected CSS in all original captures. | MISSION §1.2 |
| 2026-12-04 | Breakpoints = >=1200 / 810–1199 / <=809 (from `@media` in reference/html/index.html: 56× `(max-width:809px)`, 56× `(max-width:1199px) and (min-width:810px)`). | Measured |
| 2026-12-04 | No Framer MCP available in this session and no `framer-code/` folder provided → code components (preloader, 404 game) will be extracted from published JS bundles (Étape G fallback). | Phase 0 step 5 |
| 2026-12-04 | Next.js scaffolded with create-next-app@latest (TS, App Router, src/, ESLint, no Tailwind, webpack). | MISSION §4 |
| 2026-12-04 | Node v24.19.0, npm 11.17.0, git 2.56.0. Next/motion/Playwright versions: see package.json after install. | Phase 0 step 3 |
| 2026-12-04 | Versions: next 16.5.0, react 19.3.1, motion 14.14.0, marked 18.4.0, playwright 1.65.2 (Chromium bundled), pixelmatch 8.0.0, pngjs 7, sharp 0.35.6, prettier 3.10.2. | Phase 0 step 3 |
| 2026-12-04 | next.config: `output: "export"`, `images.unoptimized`; removed scaffold's `cacheComponents`/`partialPrefetching` (not needed for a static export). | MISSION §4 |
| 2026-12-04 | HAR archive = one file per (route, width) in reference/har/ (`<route>_<width>.har`); replay registers all of them with `notFound: 'fallback'` over a catch-all that logs+aborts. A single shared file was overwritten by each recording context. | Harness |
| 2026-12-04 | Recording uses a fresh browser per (route, width): a reused browser hung on the next `goto` after a recorded stabilize. | Harness |
| 2026-12-04 | Harness clock: `install` + `pauseAt` before navigation, `goto(domcontentloaded)` then frame-step until `readyState === 'complete'` (paused clock holds back `load`). `waitMedia` only awaits in-viewport images (off-screen lazy images never load and timers are frozen). | Harness |
| 2026-12-04 | Smooth scroll: only `lenis-prevent` string found in toplevel-deps, no `lenis` in HTML. To confirm at runtime in Étape E. | Audit |
| 2026-12-04 | **Build pipeline = extraction, not hand-writing.** `scripts/extract.mjs` parses each page's pre-rendered HTML (all 3 breakpoint variants are in the SSR DOM) into a JSON node tree (`src/generated/pages/*.json`), merges + dedupes the Framer CSS into `src/styles/framer.css` (URLs rewritten to self-hosted assets), and exports appear-animation params. A React renderer (`src/components/FramerTree.tsx`) renders the tree; interactive parts (menus, tabs, FAQ, toggles, tickers, forms, preloader, game) are swapped for custom `motion` components keyed by `data-framer-name`. Framer runtime/bundles are never shipped. | Only way to meet ≤2 % pixel / ≤2 px geometry on 34 pages × 4 widths. Deviation from "no exported HTML as-is": the markup is regenerated as React from data, with texts in JSON data (no hardcoded text in components). Flagged in LIMITATIONS. |
| 2026-12-04 | "Viyako badge (demo only, safe to delete)": the original component only shows on the vendor's domains (docs/audit/composants.md) → on the clone's domain it stays hidden, same as the original logic would do. | Audit of bundles |
| 2026-12-04 | Interactions live in src/interactions/<module>.tsx, mounted once per page by src/interactions/index.tsx; each attaches to the static markup by data-framer-name/class and swaps variants via the same framer-v-* classes and CSS as the original. | Parallel implementation without touching the renderer |
| 2026-12-04 | Page comparison uses `stitchedPage` (viewport shots every 900 px, raw CDP `Page.captureScreenshot`, stitched with sharp) instead of `fullPage:true`. fullPage resizes the viewport to the document height: 100vh/sticky sections re-layout and scroll-linked sections stay at progress 0, so most content was blank on both sides (home looked 0.356 % but proved little). page.screenshot waits on a rAF the paused clock never delivers. Measured cost: ~22 s first tile, ~4–5 s each next tile. | Measured, representative capture |
| 2026-12-04 | `#svg-templates` (sibling of `#main` in the SSR body, ~100 KB of `<symbol>`-like SVGs) is extracted into `svgTemplates` of each page JSON and rendered after the body; every `<use href="#id">` icon depended on it. | Bug found by the selectors agent |
| 2026-12-04 | Ownership of interactive components: Filter Pill + Submit Button → selectors.tsx; everything inside `nav.framer-TfGKT` → navigation.tsx; other buttons/cards/FAQ/Feature Nav/Segmented → controls.tsx; tickers → motion-widgets.tsx. Generators of controls/specs.ts in scripts/controls-gen/. | No double handling |
| 2026-12-04 | Feature Nav keeps anchor-link semantics (aria-current="location"), no tablist: the original's tabs are scroll-driven anchors, all panels stay visible. | Accessibility correctness |
| 2026-12-04 | Harness `pauseWebAnimations`: finite animations are `finish()`ed, only infinite ones frozen at t=0. Rewinding finite ones showed load-appear initial keyframes on the original (hero Tag scale .95/y16, Buttons y18 = the "~6 px hero offset"). | Measured with scripts/state-diff.mjs |
| 2026-12-04 | All clone animations are JS-driven through `src/lib/animate-el.ts` (motion animating a value store + style render), never `animate(element)`: motion hands element transforms to WAAPI, which runs on real time (not the page clock) and differs from Framer's motion values. | Clone loops were WAAPI (probe), original JS |
| 2026-12-04 | FX composition = Framer runtime `iC`: per element, sources appear (styleAppear), loop, scroll transform and presence (base style + variants/hover/load appear, absolute) are combined: x/y/rotate/skew summed, scale/opacity multiplied. Elements with captured effects get their captured `style` as base; their SSR inline transform is the effect's initial state, not a base. | Original Card: -16 (enter) + -6 (style) = -22 offscreen; Saro Card loop 0→360 added to style -8 |
| 2026-12-04 | Loop effect = runtime `Bl`: legs identity→loop (→identity when mirror), repeatDelay between legs; with pauseOffscreen, leaving lets the current leg finish, then the loop stops and resets to identity (element back to its base style). | Original Saro Card / Logo Orbit sampled at 20 scroll positions |
| 2026-12-04 | scripts/state-diff.mjs = fast diagnosis (computed geometry/opacity/transform of every keyed element, original vs clone, at every 900 px, ~5 min) used before the 18-min stitched pixel compare. | Low-RAM PC, iteration speed |

## Lanyard badges masked in pixel compares
The 7 hero lanyard badges get x = (Math.random()-0.5)*50 at mount (Wc, l.9401-9452). Even with the seeded Math.random,
the Framer runtime draws 46 numbers before the first badge, the clone 15 (measured: Logo Pair x -22.06 → rand 0.0588 =
sequence index 46; clone 9.73 → index 15). Aligning call counts would couple the clone to Framer internals, so
`openPage({maskRandom: true})` (compare.mjs only) hides the badges and their rope svg on both sides. Their timing
(start delay, -4000px first frame, drop) is checked by state-diff / scratch rope sampling, not by pixels.

## Block Notify (accueil) — pas d'écart de réentrée : l'original oscille aussi
Mesure fine (scratch `notify2.mjs` / `notify3.mjs`, 1440, pas de 50 px puis de 5 px, 8 trames de 300 ms par point) :
`.framer-19zuji9` (A-0600, seuil 0.3, entrée spring 1 s bounce 0.1 delay 0.54, sortie opacity 0 / y 16).
Il existe une fenêtre de 23 px (scrollY ≈ 5443–5466) où la sortie fait redescendre le bloc de 16 px, le ramène
au-dessus du seuil et relance l'entrée : **les deux côtés oscillent de la même façon**, trame par trame
(original 5435 : opacité 0 → 0.090 → 0.876 → 0.997 → 1 → 0.925 → 0.148 ; clone : 0 → 0.055 → 0.841 → 0.996 → 1 → 0.961 → 0.169).
Hors de cette fenêtre, les deux côtés sont identiques (opacité 0, translateY(16px)). L'écart vu auparavant venait
de l'échantillonnage tous les 900 px, qui tombait sur deux phases différentes de la même oscillation.
Conclusion : `appearEffect` n'est pas modifié ; aucune garde de réentrée n'existe dans le runtime Framer
(`eu` → `_c` : `isPlaying` n'est jamais mis à vrai, la branche `scheduledAppearState` est du code mort).

## state-diff : les éléments de surface nulle sont ignorés
`scripts/state-diff.mjs` indexe les éléments par classe (`framer-xxx#i`). Le clone conserve des copies de variantes
repliées (0×0) que le DOM vivant de l'original ne contient pas (framer-0GepW, 7xceey, AXXHl, 2TOMF, QIEkd, 1lk3rtb…) :
chaque copie décalait tous les index suivants de la classe et produisait des centaines de fausses différences.
Un élément de 0×0 ne peint rien : il est désormais ignoré à la collecte. Accueil 1440, 20 points de défilement :
**3 460 → 909 paires différentes**, et les écarts réels deviennent lisibles.

## Cascade CSS : les blocs @media après les règles inconditionnelles
`scripts/extract.mjs` fusionne le CSS des 35 pages dans `src/styles/framer.css` en gardant chaque règle à la
position de la **première** page qui la portait. Framer émet, pour un preset de texte, sa règle de base (valeurs
desktop) puis ses surcharges de breakpoint — mais chaque page n'inline que les presets qu'elle utilise, dans son
propre ordre. Résultat : une règle de base pouvait se retrouver **après** sa propre surcharge et gagner à toutes
les largeurs (même spécificité, l'ordre décide).

Mesuré à 390 px, sur 922 éléments : clone `font-size:16px / line-height:19.2px / letter-spacing:-0.16px` contre
original `15px / 18px / -0.15px` (preset `framer-styles-preset-12jrw05` et autres). Conséquences visibles :
`/blog` +127 px de hauteur (1,66 %, hors seuil ±0,5 %), titres de FAQ passant sur deux lignes, 15 070 écarts de
géométrie et 58 retours à la ligne différents sur les 35 routes.

Correctif : tous les blocs `@media` sont émis après toutes les règles inconditionnelles. Les media queries des trois
breakpoints sont mutuellement exclusives, leur ordre relatif ne change rien. Après correctif, `/contact`, `/pricing`
et `/404` à 390 px : 0 écart de texte, de ligne, de style, de géométrie et 0 px de hauteur.
