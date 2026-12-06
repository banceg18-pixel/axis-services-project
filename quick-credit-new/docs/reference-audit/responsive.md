# Responsive — QuickConfort

## Points de rupture
- Desktop : ≥ 1280px (nav horizontale complète + bouton)
- Tablette : ~768–1279px (le hamburger apparaît sous 1280px)
- Mobile : < 768px

## Changements de mise en page
| Section | Desktop | Tablette | Mobile |
|---|---|---|---|
| Nav | liens horizontaux + bouton | hamburger (< 1280) | hamburger |
| Hero | H1 64px, contenu à gauche, badge + CTA | H1 ~48px, empilé | H1 ~40px, 1 colonne, CTA pleine largeur |
| Partenaires | bandeau sur une ligne | enroulé | enroulé |
| À propos | texte / images côte à côte | 2 col → empilé | empilé |
| Stats | 4 colonnes avec séparateurs | 2×2 | 2×2 |
| Grille solutions | 3 colonnes | 2 colonnes | 1 colonne |
| Simulateur | contrôles / résultat côte à côte | 2 col → empilé | empilé |
| Demande (3 étapes) | intro / formulaire côte à côte | empilé | empilé, 1 colonne |
| Parcours | 4 colonnes | 2 colonnes | 1 colonne |
| Grille conseillers | 3 colonnes | 2 colonnes | 1 colonne |
| Grille actualités | à la une + 3 col | 2 col | 1 col |
| Pied de page | 4–5 colonnes | 2 colonnes | empilé |

## Échelle typographique
- H1 64 → ~48 → ~40px
- H2 ~48 → ~32 → ~30px
- Corps ~16–18px.

## Règles
- Aucun défilement horizontal involontaire, quelle que soit la largeur.
- Cibles tactiles ≥ 44px ; les effets de survol dégradent proprement au tactile.
- Images en `object-fit: cover` avec ratios fixes.

## Largeurs testées
Desktop 1440×900, Tablette 768×1024, Mobile 390×844 (+ 375 pour le menu mobile).
