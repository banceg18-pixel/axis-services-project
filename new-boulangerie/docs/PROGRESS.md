# PROGRESS

Statuts : [ ] à faire · [~] en cours · [x] validé (preuve)

## Phase 0 — Mise en place
- [x] Next.js 16 + motion + playwright/pixelmatch/pngjs/sharp, chromium
- [x] CLAUDE.md, docs/*
- [x] scripts npm (extract, assets, shots:ref, shots:clone, compare, test:e2e)
- [x] MCP Framer : absent (DECISIONS)

## Phase 1 — Référence
- [x] A HTML brut (reference/html, scripts/fetch-html.sh)
- [x] B searchIndex (reference/framer/searchIndex.json)
- [x] C tokens/polices (reference/framer/tokens.json, text-presets.json → src/styles/tokens.css ; fonts → public/assets/fonts + src/styles/fonts.css)
- [x] D DOM/géométrie/captures liste A (reference/{dom,geometry,screenshots}, captures stitched)
- [ ] D liste B
- [~] E interactions (loader ✓ timeline, header ✓ hide-on-scroll ; panier, galerie, survols, formulaire)
- [~] F animations (reference/framer/animations-raw.json) → docs/ANIMATIONS.md
- [~] G assets : 56 originaux (reference/assets, assets-manifest.json) ; nommage + WebP en cours (scripts/optimize-images.mjs)
- [ ] H données src/data
- [ ] I docs/AUDIT.md

## Phase 2 — Fondations
- [x] tokens.css / globals.css / polices
- [x] breakpoints partagés (src/lib/breakpoints.ts)
- [ ] site.config.ts
- [ ] Loader (1440 · 1200 · 810 · 390)
- [ ] Header + compteur panier (1440 · 1200 · 810 · 390)
- [ ] Footer (1440 · 1200 · 810 · 390)

## Phase 3 — Pages
### 404
- [ ] Hero — 1440 · 1200 · 810 · 390
### Accueil `/`
- [x] Hero — 1440 0.57% · 1200 0.81% · 810 0.24% · 390 1.43%, Δh 0 (compare/home/<w>/home-hero.png)
- [x] Introduction (Bite Into Bold) — 1440 0.64% · 1200 0.39% · 810 0.33% · 390 1.5%, Δh 0 (compare/home/<w>/home-intro.png)
- [x] About (Happy… + MORE ABOUT US) — 1440 1.52% · 1200 0.75% · 810 2.01% · 390 0.27%, Δh 0 (2 écarts géo = largeur des mots du cycleur selon l'étape capturée, dépend du temps) (compare/home/<w>/home-about.png)
- [x] Key Featured (Handcrafted + 4 cartes) — 1440 0.01% · 1200 0.04% · 810 0.33% · 390 0.19%, Δh 0 (compare/home/<w>/home-featured.png)
- [x] Quote (texte + images) — 1440 0.35% · 1200 0.17% · 810 0.83% · 390 0.19%, Δh 0 (compare/home/<w>/home-quote.png)
- [x] Ticker (SWEET MORELS) — 1440 0% · 1200 0% · 810 0% · 390 0%, Δh 0 (compare/home/<w>/home-ticker.png)
- [x] Popular Products — 1440 1.24% · 1200 1.43% · 810 0.91% · 390 0.24%, Δh 0 (compare/home/<w>/home-popular.png)
- [x] CTA (Follow the Sweet Perks) — 1440 0.11% · 1200 0.16% · 810 0.24% · 390 0.51%, Δh 0 (compare/home/<w>/home-cta.png)
### Boutique `/framer-commerce`
- [x] Hero (titre + filtres + grille) — 1440 0.87% · 1200 0.08% · 810 0.91% · 390 0.26%, Δh 0 (compare/shop/<w>/shop-hero.png)
### `/style/soft-baked`
- [ ] Hero — 1440 · 1200 · 810 · 390
### `/style/cream-filled`
- [ ] Hero — 1440 · 1200 · 810 · 390
### `/style/extra-glazed`
- [ ] Hero — 1440 · 1200 · 810 · 390
### Fiche produit (velvet-sprinkle, 4 largeurs)
- [ ] Hero (galerie + infos + panier) — 1440 · 1200 · 810 · 390
- [ ] Ticker — 1440 · 1200 · 810 · 390
- [ ] Show more (MAYBE YOU LOVE IT) — 1440 · 1200 · 810 · 390
### Autres fiches (5 × 1440/390)
- [ ] creamy-blossom — 1440 · 1200 · 810 · 390
- [ ] cocoa-dreamer — 1440 · 1200 · 810 · 390
- [ ] caramel-drizzle — 1440 · 1200 · 810 · 390
- [ ] sugared-delight — 1440 · 1200 · 810 · 390
- [ ] sugar-cloud — 1440 · 1200 · 810 · 390
### About `/about`
- [ ] Hero — 1440 · 1200 · 810 · 390
- [ ] Intro — 1440 · 1200 · 810 · 390
- [ ] Ticker — 1440 · 1200 · 810 · 390
- [ ] Quality Commit (4 cartes) — 1440 · 1200 · 810 · 390
- [ ] Member (équipe) — 1440 · 1200 · 810 · 390
### Contact `/contact`
- [ ] Hero (titre + formulaire) — 1440 · 1200 · 810 · 390
### Term `/legal/term`
- [ ] Hero — 1440 · 1200 · 810 · 390

## Phase 4 — Interactions
- [ ] Loader (règle d'affichage)
- [ ] Panier (ajout, compteur, tiroir, qty, suppression, sous-total, persistance, Shopify/non connecté)
- [ ] Bite Now
- [ ] Galerie produit, quantité (bornes)
- [ ] Filtres actifs
- [ ] Tickers/marquees
- [ ] Titres animés
- [ ] Formulaire contact (submitForm)
- [ ] Header mobile, survols, liens externes

## Phase 5 — Animations (docs/ANIMATIONS.md)
- [ ] toutes les lignes implémentées
- [ ] validation vidéo/échantillonnage
- [ ] prefers-reduced-motion

## Phase 6 — Responsive (listes A, B, C)
- [ ] A
- [ ] B
- [ ] C (809/810, 1199/1200 ±1)

## Phase 7 — Comparaison (compare/report.md)
- [ ] scripts/compare.mjs
- [ ] toutes lignes OK

## Phase 8 — Tests Playwright
- [ ] navigation · loader · panier · produit · formulaire · header mobile · réseau/console · responsive · a11y

## Phase 9 — Qualité
- [ ] sémantique/alt/meta · images optimisées · build · Lighthouse

## Livrables
- [ ] README.md · docs/RAPPORT.md

## Journal
- 2026-11-20 : Phase 0 faite. Référence capturée (15 pages × 4 largeurs). Audits par page délégués (docs/audit/{home,about,shop,product,contact,legal-404,shared}.md, docs/LINKS.md, reference/data/products.json). Écrits : Loader, Picture, Ticker, CartProvider, shopify.ts, forms.ts, compare.mjs, serve.mjs. Prochaine étape : intégrer les audits → données (src/data) → Header/Footer → pages.
- 2026-11-20 (fin de session, limite d'usage) :
  - FAIT : boutique + 3 /style/* (section hero OK aux 4 largeurs, compare/report.md). Page /about écrite (src/sections/about/*) : hero OK ×4, members OK ×4, quality OK ≥810 (g4 = écarts géo à voir), **KO** : about-intro (72 écarts géo = lettres découpées en spans → clé texte ; diff 1.6 %), about-ticker (62 % : masque ticker à corriger dans compare.mjs — le masque de l'original cible `Section: Ticker` mais le ticker clone `data-mask=ticker` n'est pas dans la même zone/coord ; vérifier), about-quality 390 (37 % : layout phone des cartes à revoir).
  - Audits terminés : docs/audit/{home,about,shop,contact,legal-404,shared}.md, docs/LINKS.md. Audit produit/panier (docs/audit/product.md, reference/data/products.json) : terminé (docs/audit/product.md, reference/data/products.json, reference/assets/shopify/). Panier : 500/500/450/100 % de large, overlay noir 0.8, slide 0.5 s [.12,.23,0,1] ; quantité 1–15 ; « Your cart is empty ».
  - Faits clés : loader = accueil seulement, rejoué à chaque arrivée sur / (y compris navigation interne) ; Lenis 1.1.9 durée 0.8 (smooth wheel) → à ajouter (DECISIONS) ; header masqué au scroll bas (opacity + y −64, 0.5 s [.12,.23,0,1]), menu burger seulement ≤809 ; 404 = header sans footer + ticker « Not found / 404 » 80 px/s.
  - PROCHAINES ÉTAPES : Header + Footer (docs/audit/shared.md) dans layout (sauf footer sur 404), déplacer <Loader/> dans la page d'accueil, Lenis, puis Accueil (docs/audit/home.md), Fiche produit + panier, Contact, Term, 404. Le serveur statique : `node scripts/serve.mjs 3000` après `npm run build`.
- 2026-11-20 (reprise) : Header (nav, trait barré au survol, masquage au scroll, menu overlay ≤809 avec pops 0.4/0.5/0.6/1.0 s), Footer (email fit-text, flip Button Medium, soulignements), CartProvider + Lenis 1.1.9 dans le layout, Loader déplacé sur `/`. Vérifié sur /about : rects header = audit (1440 : About 1032, Contact 1116, Shop 1236, Cart 1310×90 ; 810 : Cart 699×79 ; 390 : Cart 251, icône 346,16), hauteurs footer 449/430/411/365, email 1360×112/1120×92/746×61/350×29 ; footer 1440/390 et menu ouvert 390 visuellement identiques à la référence. 404 console attendus = prefetch de /contact (page pas encore faite).
  - PROCHAINES ÉTAPES : Accueil (docs/audit/home.md, Button Main), Fiche produit + tiroir panier (le bouton Cart appelle déjà `setOpen(true)`), Contact, Term, 404 (masquer le footer), puis rattraper about-intro/ticker/quality 390.
- 2026-11-20 (accueil) : 8 sections (src/sections/home/*), Button Main (src/components/ButtonMain.tsx), FitText, useMedia ; 9 images ajoutées (reference/asset-names.json → home/*). Comparaison : pleine page 0.53/0.41/0.69/0.39 % (1440/1200/810/390), Δh 0, 55/92 OK sur la page (reste : 2 écarts géo du cycleur About). Valeurs échantillonnées = audit : cercle Intro ×5.5 @y450, scrollLeft KF 276 @3000 / 820 @3450, 1re lettre Quote 0.51 @4650, img1 0.747 @5700, img2 0.42 @5850, fond rose dès y≥5472, bouton Explore icône 1135→1352, largeur 269. Pas de régression shop/style/about (about-ticker passe maintenant grâce au masque).
  - compare.mjs : les éléments situés dans une zone masquée (ticker) sont exclus de la comparaison géométrique.
  - PROCHAINES ÉTAPES : Fiche produit + tiroir panier, Contact, Term, 404, puis about-intro (g72) / about-quality 390.
