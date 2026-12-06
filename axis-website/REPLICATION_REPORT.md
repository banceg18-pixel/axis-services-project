# Replication Report — Strata

**Référence :** https://strata-webflow-template-for-technology.webflow.io/
**Réplique :** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion
**Date :** 30/09/2026

---

## Pages

**13 fichiers `page.tsx`** produisant **26 routes** (dont 11 générées statiquement
depuis les données CMS locales).

| Route | Type | Statut |
|---|---|---|
| `/` | statique | ✓ |
| `/about` | statique | ✓ |
| `/services` | statique | ✓ |
| `/work` | liste | ✓ |
| `/work/[slug]` ×5 | SSG | ✓ |
| `/blog` | liste | ✓ |
| `/post/[slug]` ×4 | SSG | ✓ |
| `/team/[slug]` ×6 | SSG | ✓ |
| `/contact` | statique | ✓ |
| `/coming-soon` | statique, sans chrome | ✓ |
| `/resources/style-guide` | statique | ✓ |
| `/resources/licenses` | statique | ✓ |
| `/resources/changelog` | statique | ✓ |
| `/404` + `not-found` | 404 | ✓ |

Les URLs correspondent une à une à celles du site d'origine, y compris la
structure `/post/…` (et non `/blog/…`) pour les articles.

## Routes

26 au total. **25 liens internes vérifiés automatiquement, 0 cassé.**

## Assets

**95 fichiers**, 3,9 Mo, tous servis en local — aucune dépendance au CDN Webflow.

| Dossier | Nb |
|---|---|
| `public/images` | 63 |
| `public/logos` | 22 |
| `public/icons` | 8 |
| `public/fonts` | 2 (Geist, Geist Mono) |

Les variantes responsives de Webflow (`-p-500`, `-p-1080`…) ont été écartées au
profit des originaux ; `next/image` régénère les tailles nécessaires.
Le tableau asset par asset est dans `REPLICATION_AUDIT.md` § 6.

## Components

**39 composants** répartis en `layout/`, `sections/`, `cards/`, `forms/`, `ui/`.

`Navbar` · `Footer` · `FixedBackground` — `Hero` · `Expertise` ·
`IndustriesCarousel` · `GlobalPresence` · `StatsPinned` · `RecentWork` ·
`Testimonials` · `BlogTeaser` · `CtaSection` · `PageHero` · `AboutPanels` ·
`FoundingStatement` · `Timeline` · `TeamIntro` · `TeamGrid` · `Process` ·
`ServicePillars` · `ServicePanels` · `NotFound` — `ProjectCard` (2 variantes) ·
`BlogCard` · `TeamCard` — `ContactForm` · `NewsletterForm` — `Button` ·
`SlidingText` · `TextLink` · `Label` · `BulletList` · `Reveal` ·
`SectionHeading` · `Accordion` · `LogoReel` · `ParallaxGlobe` ·
`ReadingProgress` · `ScrollText`.

Les contenus CMS vivent dans `src/data/` (`site`, `services`, `projects`,
`posts`, `team`) ; aucun composant ne duplique de contenu.

## Animations

**15 comportements reproduits**, chacun mesuré sur le site d'origine :

1. Révélation au scroll — opacité 0→1 + `translateY(40px)`, 0,7 s, jouée une fois
2. **Carrousel « industries » épinglé** — piste 2160 px, `sticky top:40`, quatre panneaux de 864 px, translation de −2808 px pilotée par le scroll
3. **Statistiques épinglées** — piste 2700 px, trois cartes montant en cascade depuis `translateY(+900px)`
4. Globe en parallaxe derrière la grille d'expertise
5. Timeline « About » — barre de progression verticale remplie au scroll
6. Déclaration fondatrice épinglée — les mots se démasquent un à un (opacité + flou)
7. Bande d'équipe qui s'élargit de 15 % à 100 % au scroll
8. Boutons à texte glissant (deux copies empilées dans une fenêtre de 30 px)
9. Survol boutons — blanc → vert `#a7ffcb`
10. Survol liens de navigation — blanc → `#c9c9c9`, 0,2 s
11. Cartes projet — vignette révélée au survol (`translateY(40px)` + opacité)
12. Cartes blog / équipe — zoom image 1,075 / 1,05
13. Carrousel de témoignages — 3 slides, pagination à points
14. Slider des piliers de services — 3 slides
15. Accordéon FAQ + réel des logos clients + point pulsé de la carte du monde

Easing dominant : `cubic-bezier(0.25, 0.1, 0.25, 1)`.

## Interactions

Navigation desktop + dropdown « All Pages » 4 colonnes · menu mobile ·
accordéon FAQ · deux carrousels · deux sliders · formulaire de contact avec
validation par champ et état de succès · formulaire newsletter · liens
Previous/Next entre projets et articles · sommaire d'article avec barre de
progression de lecture · survols de cartes, boutons et liens.

Sur écran tactile (< 992 px) les contenus normalement révélés au survol
(listes d'expertise, vignettes de projet, plaques d'équipe) sont affichés en
permanence — sans quoi ils resteraient inaccessibles.

## Responsive

Breakpoints Webflow repris tels quels : **479 / 767 / 991**.

Titres fluides (`vw`) avec les paliers mesurés :

| | ≥ 992 | 480–991 | ≤ 479 |
|---|---|---|---|
| h1 | 5.5vw | 9vw | 13vw |
| h2 | 3.5vw | 6vw | 11vw |
| corps | 15/22.5 | 15/22.5 | 14/21 |
| gouttière | 40px | 15px | 15px |

**Largeurs testées :** 320 · 360 · 375 · 390 · 414 · 430 · 768 · 820 · 912 ·
1024 · 1280 · 1366 · 1440 · 1536 · 1920.

Résultat sur 11 pages × 15 largeurs (165 combinaisons) :
**aucun débordement horizontal, aucune image cassée.**

## Tests

| Test | Résultat |
|---|---|
| `npm run build` | ✓ compilé, 28 pages générées |
| `npm run lint` | ✓ aucun warning ESLint |
| `npm run typecheck` | ✓ aucune erreur TypeScript |
| Navigation (25 liens internes) | ✓ 0 cassé |
| Erreurs console (production, 8 pages parcourues intégralement) | ✓ 0 |
| Images cassées | ✓ 0 |
| Débordement horizontal | ✓ 0 |
| Comparaison visuelle | voir ci-dessous |

### Comparaison visuelle

Méthode : extraction des styles calculés et de la position de **chaque élément**
des deux sites à la même largeur de fenêtre, puis diff automatique
(x, y, taille, graisse, interligne, letter-spacing, couleur, largeur, images).

Écart de hauteur totale de page, réplique vs original :

| Page | 1440 px | 991 px | 390 px |
|---|---|---|---|
| Accueil | **+15 px** sur 12 166 (0,1 %) | −994 px | +1 084 px |
| About | −168 px sur 10 440 (1,6 %) | +343 px | — |
| Blog | **+16 px** sur 2 658 (0,6 %) | — | — |
| Contact | **+11 px** sur 3 205 (0,3 %) | −96 px | — |
| Work | ~0 | — | — |
| Team member | −3 px sur 1 923 (0,2 %) | — | — |

Sur l'accueil à 1440 px, il ne reste que **7 écarts de texte** sur ~180 éléments
comparés, tous des artefacts de mesure (voir Limitations).

## Problèmes détectés

1. Conteneur écrasé par l'utilitaire `container` de Tailwind (largeur bloquée à 992 px).
2. Police Geist absente du catalogue `next/font/google` de Next 14.
3. Cartes d'expertise : listes et bouton visibles alors qu'ils sont masqués au repos sur l'original.
4. Rythme inter-sections fixé à 250 px, alors que l'original passe à 150 px sous 992 px.
5. Corps de texte figé à 15 px, alors que l'original descend à 14 px sous 480 px.
6. Carrousel « industries » et statistiques empilés sous 992 px, alors que l'original les épingle aussi en tablette.
7. Panneau des logos clients affiché en grille figée au lieu du réel à deux marques.
8. Clés React dupliquées sur les listes à puces des pages projet.
9. Cartes projet à hauteur minimale fixe sur mobile → grand vide sous le texte.
10. Marqueurs de la carte du monde affichés sur mobile alors que l'original les masque.
11. Formulaire de contact empilé en tablette au lieu de rester sur deux colonnes.
12. Sommaire d'article placé dans la colonne étroite au lieu de la gouttière gauche.

## Problèmes corrigés

Les douze points ci-dessus sont corrigés :

1. `corePlugins: { container: false }` dans la config Tailwind ; `.container` redéfini comme fluide.
2. Geist et Geist Mono téléchargés et servis via `next/font/local` (`public/fonts`).
3. Blocs révélés au survol ≥ 992 px, visibles en permanence en dessous.
4. Utilitaire `.section-gap` (250 px → 150 px sous 992 px) appliqué à toutes les sections.
5. Utilitaire `.text-body` adossé au token `--fs-body`, substitué partout (15 fichiers).
6. Pistes épinglées activées dès 768 px, avec des hauteurs mesurées par breakpoint (620 / 1437 / 2160 px pour le carrousel, 2550 / 2700 px pour les statistiques).
7. Composant `LogoReel` — fenêtre de 56 px, deux marques, cycle de 8 s décalé cellule par cellule.
8. Clés `` `${item}-${i}` `` dans `BulletList`.
9. Hauteurs minimales et `justify-between` réservés au desktop.
10. Marqueurs masqués sous 992 px.
11. Grille passée en `tb:grid-cols-2`.
12. Sommaire en colonne de 200 px dans la gouttière, article en carte `#262626` de 853 px.

## Limitations éventuelles

- **Sections pilotées par le scroll.** Le diff compare les deux sites à
  `scrollY = 0`. Or sur l'original les panneaux du carrousel, les cartes de
  statistiques et les trois panneaux de la page About sont déjà décalés par leur
  transformation de départ à cet instant. Les écarts résiduels sur ces éléments
  (+500 px et plus) mesurent cette différence d'état, pas de rendu : une fois
  déroulées, les sections se superposent. Vérification faite par captures.

- **Durées d'épinglage.** Les hauteurs de piste sont calées sur les mesures de
  l'original (2160 px et 2700 px en desktop). L'original les augmente en
  tablette d'une façon qui n'est pas dérivable d'une règle simple ; les valeurs
  retenues (1437 px et 2550 px) reproduisent les positions relevées à 991 px
  mais l'écart de hauteur totale y reste de l'ordre de 1 000 px.

- **Texte fragmenté.** La déclaration fondatrice de la page About est découpée
  mot à mot pour l'animation ; le diff la signale comme « manquante » alors
  qu'elle est bien rendue.

- **Contenu de remplissage.** Les corps d'article et d'étude de cas de
  l'original sont du lorem ipsum. Ils sont reproduits tels quels : c'est le
  contenu réel du modèle.

- **Copie absente des pages profondes.** Pour deux études de cas, l'original
  n'expose pas de liste à puces dans son CMS (elle n'apparaît que sur la carte
  « Next project » d'une autre page). Les trois puces manquantes ont été
  rédigées dans la même veine et sont signalées ici plutôt qu'inventées en
  silence : `augmented-reality-solutions-for-retail-innovation` et
  `predictive-insights-for-a-global-bank` dans `src/data/projects.ts`.

- **Badges Webflow.** Les surcouches « Buy this template » et « Made in Framer »
  du site d'origine ne sont pas reproduites : elles appartiennent à la plateforme
  d'hébergement, pas au design.

---

## Lancer le projet

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```
