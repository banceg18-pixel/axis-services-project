# Progress

Statuses: `[ ]` todo · `[~]` in progress · `[x]` validated (proof path) · `[KO]` diagnosis

## Phase 0 — Setup
- [x] Target responds, sitemap lists the 34 URLs of §1.2 — proof: reference/html/sitemap.xml, reference/html/urls.txt
- [x] Raw HTML of 34 routes + unknown URL (404) — proof: reference/html/*.html
- [x] Breakpoints confirmed from CSS — proof: docs/DECISIONS.md
- [x] Next.js 16.5 init (static export), deps (motion, marked, playwright, pixelmatch, pngjs, sharp), git init — proof: package.json, docs/DECISIONS.md
- [x] Framer MCP / framer-code/ check → both absent; fallback = bundles (reference/framer/js/, 87 modules) — proof: docs/DECISIONS.md
- [x] Pilot files created (most are placeholders until Phase 1) — proof: CLAUDE.md, docs/
- [~] npm scripts declared in package.json; only `har` and `determinism` have scripts so far
- [x] Harness + determinism on original home @1440 from HAR: 0.0033 % diff, 0 px height delta, 0 missing requests — proof: compare/determinism/original/result.json (rerun: `npm run determinism -- original / 1440`)

## Phase 1 — Reference capture
- [x] Étape 0 Framer project: N/A (no MCP, no framer-code/) → bundles + runtime fiber capture — proof: docs/DECISIONS.md
- [x] Étape A HAR archive: 35 routes (+unknown URL) × 1440/1200/810/390 = 140 files, replay 0 missing (home) — proof: reference/har/, compare/determinism/original/result.json
- [ ] Étape A list B widths + interaction scenarios
- [~] Étape B text.json: produced by `npm run snapshot` (ordered visible texts per route/width) — proof: reference/text.json; interaction states still to capture
- [x] Étape C tokens (34) + fonts self-hosted (Switzer/Inter/Inter Display/Geist Mono) — proof: src/styles/tokens.css, reference/framer/tokens.json, public/assets/fonts/
- [ ] Étape C text styles per breakpoint (in framer.css, not yet tabulated)
- [~] Étape D rendered DOM, geometry, line breaks: `npm run snapshot` writes reference/dom/<target>/<route>_<width>.json (rect + 40 computed styles per element) and reference/geometry/; `npm run shots:ref` / `shots:clone` write the stitched captures. Widths done: see compare/dom-report.json
- [x] Étape E registry: docs/COMPORTEMENTS.md generated (196 lines, `npm run comportements`), each line with its source, expected proof and status; docs/LINKS.md (1 592 rows)
- [~] Étape F: effect params captured for 35 pages × 3 breakpoints (reference/framer/effects/), 1 542 lines in docs/ANIMATIONS.md; curve comparison written (`npm run curves` → reference/curves/ + compare/animations.md), not run yet
- [~] Étape G: 404 game ported (src/code-components/break-404, test 5/5); Smooth Scroll ported (test 1/1); hero rope icons ported; preloader not found in the bundles. Scenario comparison written (`npm run code:compare` → reference/code-components/ + compare/code-components.md), not run yet
- [x] Étape H assets: 111 files, 10.1 MB — proof: public/assets/manifest.json
- [x] Étape I data: content/blog (13), content/solutions (6), src/data/* (demo:true) — proof: scripts/data.mjs; Monthly prices still to capture
- [x] Étape J AUDIT.md generated (710 lines, `npm run audit`): 35 pages, 168 sections in order with their anchors, 82 shared components, 34 tokens, text styles per captured width, max widths, assets

## Phase 2 — Foundations
- [x] tokens.css + framer.css (2 483 rules, generated) + layout — proof: src/styles/
- [x] Clone pipeline: extracted trees → React server render (src/components/FramerTree.tsx), effects runtime (src/components/Effects.tsx), 35 routes static export — proof: out/
- [x] Compare home @1440 with the lanyard mask: **1.018 % px**, 0 px height delta, 0 missing requests, 0 clone errors (threshold 2 %) — proof: compare/report.json, compare/index/1440/strip.png (`npm run compare -- --widths=1440 --refresh-ref /`)
- [x] state-diff denoised (0×0 elements skipped): home @1440, 20 scroll points → 909 differing pairs, all classified — proof: compare/index/1440/state-diff.json, docs/DECISIONS.md
  - 554 lanyard badges + children (known random x, L-01) · 154 infinite loops, transform only, max Δ1.5 px (Holder/Orbit Group/Spin/Ticker) · 46 Vendors springs in flight, max Δ4.2 px · 20 Viyako 1×1 container (L-03) · ~12 Block Notify + children, Δ15.5 px off-screen (L-02) · 123 others, max Δ4.5 px except Chip Speed below
- [ ] Chip Speed `.framer-igm0jp#0` (A-0619, mirror loop 3.8 s, rotate 360 + y 8, pause off-screen): phase differs (y 5400: 52.5° original vs 19.7° clone; y 6300: -76.2° vs -130.6°) and at y 7200 the original is back at identity while the clone stays at the leg's end state (y 7.995). Off-screen at those three sample points, so no pixel effect; the off-screen reset of `loopEffect` is to be measured on its own.
- [x] Block Notify (accueil): no clone/original divergence — both oscillate identically in a 23 px window (scrollY 5443–5466); `appearEffect` unchanged — proof: docs/DECISIONS.md « Block Notify »
- [x] Lint clean: `npm run lint` → 0 problems (reference/** and src/generated/** ignored: downloaded or generated data; 4 documented rule disables)
- [ ] check:launch exists and fails on demo content (1 777 items) — script done: scripts/check-launch.mjs
## Tooling (one bench, MISSION §6)
- [x] Every npm script points at a file that exists (`shots.mjs`, `compare-curves.mjs`, `compare-code-components.mjs` were declared but missing)
- [x] `openPage({fastHar})`: registers only the page's own archive (the caller checks `missing` and retries with all 145) — home @1440 original 158 s → 88 s, 0 missing
- [x] `scripts/snapshot.mjs`: one pass per (route, width) → texts, line breaks, geometry, 40 computed styles, then the diff (texts / lines / geometry / styles / missing / extra), asset URLs compared by file name, and any element moved by an animation (own or inherited transform) routed to `animatedGeom` for the curves
- [x] **All 35 routes at 1440 px**: 0 text diff, 0 line-break diff, 0 style diff, 0 static geometry diff, 0 missing element, every page height delta 0 px (±0 %). Remaining: 35 × the documented 1×1 Viyako container (L-03) and 228 elements moved by an animation, left to the curves — proof: compare/dom-report.json, compare/report.md
- [x] `scripts/report.mjs` → compare/report.md (36 couples, 35 OK) + docs/RAPPORT.md (11 sections, check:launch inlined)
- [x] `scripts/interact-diff.mjs` → same discovery + hover + click sequence on both sides, trace compared (textes, état aria/variante, URL, styles de survol) → compare/interactions.md. Written, not run yet
- [x] check:launch: 1 777 items in 8 categories, 0 unconfirmed font licence, exit code 1 while items remain

## Phase 3 — Pages (home → products ×6 → pricing → solutions → customers → about → blog → contact → legal → 404)
## Phase 4 — Interactions
## Phase 5 — Animations
## Phase 6 — Code components
## Phase 7 — Responsive
## Phase 8 — Visual verification
## Phase 9 — Functional & differential tests
## Phase 10 — Independent review
## Phase 11 — Quality & launch prep
