# Assets — QuickConfort

Toutes les images sont servies localement depuis `public/assets/images/`
(voir `public/assets/manifest.json`). Elles sont régénérables via
`npm run assets:download` (`scripts/download-images.mjs`).

- **Photos de scène** : libres de droit (Unsplash, licence libre sans attribution requise), en rapport avec le domaine (maisons, immeubles, clés, rendez-vous conseiller, rénovation, finances, déménagement).
- **Portraits** : portraits professionnels (Unsplash) pour les conseillers et les témoignages.
- **Logo / favicon** : emblème SVG inline (`components/ui/LogoMark.tsx`) et `app/icon.svg`.

## Polices
- **DM Sans** — principale (titres + UI). H1 ≈ 64px / graisse 500.
- **Geist** — chiffres (compteurs, simulateur).
- **Inter** — secondaire.
Chargées via `next/font/google`.

## Jetons de couleur
| Jeton | Valeur | Usage |
|---|---|---|
| navy | `#001E40` | Texte principal, sections sombres |
| navy-80 | `rgba(0,30,64,.8)` | Texte secondaire sur fond clair |
| blue | `#012988` | Boutons principaux, accents, porte du logo |
| ice | `#F8FAFF` | Fond de section clair, boutons clairs |
| ice-2 | `#EDF3FF` | Fond clair alternatif, puces |
| muted | `#8697AA` | Libellés discrets, séparateurs |
| white | `#FFFFFF` | Fonds, texte sur fond sombre |

## Carte des images (fichier → usage)
### Hero / CTA
- `hero-home.jpg` — maison moderne (hero accueil + bandeau CTA du pied de page).

### Avatars « confiance » (hero) & témoignages
- `person-camille.jpg`, `person-thomas.jpg`, `person-sarah.jpg`, `person-aicha.jpg` (réutilisés).

### Section À propos
- `about-large.jpg` (rendez-vous conseiller), `about-1.jpg` (intérieur), `about-2.jpg` (rendez-vous), `about-3.jpg` (immeuble).

### Portraits conseillers (ordre = liste)
1. Camille Laurent — `person-camille.jpg`
2. Thomas Mercier — `person-thomas.jpg`
3. Sarah Benali — `person-sarah.jpg`
4. Julien Rousseau — `person-julien.jpg`
5. Aïcha Nourry — `person-aicha.jpg`
6. Lucas Fontaine — `person-lucas.jpg`

### Images solutions (ordre = slugs)
`sol-pret-immobilier.jpg`, `sol-primo-accedant.jpg`, `sol-investissement-locatif.jpg`,
`sol-rachat-credits.jpg`, `sol-renegociation.jpg`, `sol-pret-relais.jpg`,
`sol-pret-travaux.jpg`, `sol-assurance-emprunteur.jpg`

### Vignettes actualités
`news-taux.jpg`, `sol-primo-accedant.jpg`, `sol-investissement-locatif.jpg`,
`sol-rachat-credits.jpg`, `sol-assurance-emprunteur.jpg` (réutilisées),
`news-endettement.jpg`, `news-agence.jpg`

> `next/image` génère les variantes responsives localement à partir de ces fichiers.
