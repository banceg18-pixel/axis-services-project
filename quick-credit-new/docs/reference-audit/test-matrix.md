# Matrice de tests — Playwright

Exécution : `npm test` (build de production + `next start` sur :3100, puis la suite).
**73 tests · Chromium.**

## Routes (`tests/routes.spec.ts`) — 32
Pour chacune des 30 routes de contenu : statut < 400, `<h1>` visible, pied de page
présent. Plus : 404 personnalisée sur une route inconnue, et rechargement direct
d'une page de détail.

## Navigation (`tests/navigation.spec.ts`) — 4
- Les liens de nav desktop pointent vers les bonnes routes.
- Logo → accueil.
- Les liens « Nos solutions » du pied de page résolvent.
- Mobile : le hamburger ouvre le menu, un lien navigue, Échap ferme.

## Interactions (`tests/interactions.spec.ts`) — 8
- CTA hero → `/simulation` ; carte solution → page détail.
- Actualités : filtre par catégorie, recherche par mot-clé, « Voir plus d'articles ».
- Formulaire de contact : validation des champs requis, rejet d'un e-mail invalide, soumission → confirmation.

## Simulation (`tests/simulation.spec.ts`) — 3
- Le simulateur affiche une mensualité estimée et réagit aux curseurs.
- La demande de financement bloque si l'étape 1 est incomplète.
- Parcours complet des 3 étapes → « Demande envoyée ».

## Animations (`tests/animations.spec.ts`) — 3
- Les compteurs atteignent 15 ans / 5000+ / 22+ / 98%.
- Les sections sous la ligne de flottaison se révèlent au défilement (opacity 1).
- En `reduced-motion` : contenu et compteurs affichés sans animation.

## Responsive (`tests/responsive.spec.ts`) — 23
- 1440 / 768 / 390 : aucun débordement horizontal sur 7 pages.
- Mode de navigation (liens vs hamburger) selon la largeur.
