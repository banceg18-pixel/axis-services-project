# Sweet Morels clone — rules (full brief: docs/MISSION.md)
Avant toute action, lis docs/PROGRESS.md.
1. Mesurer, jamais deviner : valeurs depuis reference/ (css, geometry, framer/animations-raw.json). Estimations → docs/LIMITATIONS.md.
2. Pas de WebFetch pour l'audit : curl / Playwright → fichiers bruts. N'affiche jamais un fichier Framer entier (rg, scripts).
3. Tout ce qu'on apprend → disque (docs/). Ne copie pas le runtime Framer ni Framer Commerce.
4. Aucun contenu inventé : textes/prix dans src/data/. Aucune déclaration sans preuve (compare/, tests/).
5. Autonomie : décider, consigner dans docs/DECISIONS.md, avancer. Regarder les PNG produits.
Breakpoints (confirmés, CSS d'origine) : Desktop ≥1200 · Tablet 810–1199 · Phone ≤809.
Stack : Next.js 16 App Router, export statique, TS, CSS Modules + tokens.css, motion. Tests : Playwright, pixelmatch.
Captures : `npm run shots:ref|shots:clone` (scripts/capture.mjs, captures « stitched » viewport par viewport, header masqué).
Next 16 : lire node_modules/next/dist/docs/ avant d'utiliser une API inconnue.
Licence Single-Use (Mino Area) : garder « DESIGN & CREATED BY MINO », pas de dépôt public.
