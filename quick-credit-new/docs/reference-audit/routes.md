# Routes — QuickConfort

Toutes les routes sont prérendues (statique ou SSG) au build.

## Pages statiques
| Route | Titre | Notes |
|---|---|---|
| `/` | Accueil | Hero sombre sur photo de maison, nav transparente, bandeau partenaires, simulateur |
| `/a-propos` | À propos | Approche, valeurs (4), stats, teaser conseillers, témoignages |
| `/solutions` | Nos solutions | Grille de 8 cartes de solutions de financement |
| `/conseillers` | Nos conseillers | Grille de 6 conseillers |
| `/actualites` | Actualités | Article à la une + grille filtrable + recherche + « Voir plus » |
| `/simulation` | Simulation & demande | Simulateur de prêt + demande de financement (3 étapes) |
| `/contact` | Contact | Colonne d'infos + formulaire de contact |

## Détail solutions (8)
`/solutions/<slug>` — slugs :
`pret-immobilier`, `primo-accedant`, `investissement-locatif`, `rachat-de-credits`,
`renegociation-pret`, `pret-relais`, `pret-travaux`, `assurance-emprunteur`

## Détail conseillers (6)
`/conseillers/<slug>` — slugs :
`camille-laurent`, `thomas-mercier`, `sarah-benali`, `julien-rousseau`,
`aicha-nourry`, `lucas-fontaine`

## Détail actualités (7)
`/actualites/<slug>` — slugs :
`taux-immobiliers-tendances-2026`, `reussir-son-premier-achat-immobilier`,
`investissement-locatif-financer-son-projet`, `rachat-de-credits-quand-y-penser`,
`assurance-emprunteur-faire-jouer-la-concurrence`, `comprendre-le-taux-d-endettement`,
`quickconfort-ouvre-une-nouvelle-agence-a-lyon`

## Légal (2)
`/legal/mentions-legales`, `/legal/confidentialite`

## Erreur
`404` — page not-found personnalisée (FR).

**Total routes de contenu : 7 statiques + 8 + 6 + 7 + 2 = 30, + 404.**
Le build génère 34 entrées (routes ci-dessus + `_not-found` + `icon.svg`).

## Liens externes
- Réseaux sociaux (pied de page) : facebook.com, instagram.com, linkedin.com, x.com (destinations d'exemple).
- CTA principal de conversion : `/simulation` (« Simuler mon prêt »).
