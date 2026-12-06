# Replication Audit — Strata

**Source de vérité :** https://strata-webflow-template-for-technology.webflow.io/
**Stack cible :** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion
**Date de l'audit :** 29/09/2026

L'audit a été mené au navigateur (Playwright headless) : navigation réelle, styles
calculés relevés élément par élément, captures par fenêtre (et non pleine page, qui
casse les animations liées au scroll), à trois largeurs — 1440, 991 et 390 px.

---

## 1. Cartographie des routes

25 routes découvertes par crawl récursif de tous les liens internes, plus la 404.

| Route | Type | Titre |
|---|---|---|
| `/` | statique | Strata — Webflow HTML website template |
| `/about` | statique | About |
| `/services` | statique | Services |
| `/work` | liste CMS | Work |
| `/work/[slug]` | détail CMS (×5) | Single Work |
| `/blog` | liste CMS | Blog |
| `/post/[slug]` | détail CMS (×4) | Blog Post |
| `/team/[slug]` | détail CMS (×6) | Team Member |
| `/contact` | statique | Contact |
| `/coming-soon` | statique, sans nav/footer | Coming Soon |
| `/resources/style-guide` | statique | Style Guide |
| `/resources/licenses` | statique | Licenses |
| `/resources/changelog` | statique | Changelog |
| `/404` | statique | Page not found |

**Slugs `work` :** `optimizing-ai-operations-for-a-healthcare-provider`,
`augmented-reality-solutions-for-retail-innovation`,
`predictive-insights-for-a-global-bank`,
`scaling-digital-transformation-for-a-technology-enterprise`,
`smart-personalization-for-a-smartphone-manufacturer`

**Slugs `post` :** `the-future-of-ai-in-healthcare`, `building-trust-in-financial-ai-systems`,
`preparing-enterprises-for-digital-transformation`, `augmented-reality-redefining-retail-experiences`

**Slugs `team` :** `hannah-meyer`, `michael-torres`, `laura-bennett`, `sofia-ramirez`,
`daniel-hughes`, `jackson-levit`

> Note : le site original place les articles sous `/post/…` (et non `/blog/…`). La
> réplique conserve cette structure pour que chaque URL corresponde à l'originale.

---

## 2. Système de design

Webflow expose l'intégralité du design system en variables CSS ; les valeurs
ci-dessous sont relevées telles quelles, sans interprétation.

### Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `jet-black` | `#1e1e1e` | fond de page |
| `black` | `#262626` | fond des cartes |
| `dark-grey` | `#3d3d3d` | champs de formulaire |
| `border-grey` | `#282828` | bordures 1px, points du fond |
| `light-grey` | `#c9c9c9` | texte courant |
| `white` | `#ffffff` | titres, boutons pleins |
| `green` | `#a7ffcb` | accent |

### Typographie

Polices : **Geist** (corps + titres) et **Geist Mono** (labels) — toutes deux
disponibles sur Google Fonts, donc chargées via `next/font/google` (self-host
automatique, aucun appel réseau tiers à l'exécution).

| Style | Taille | Interligne | Graisse | Letter-spacing |
|---|---|---|---|---|
| h1 | `5.5vw` | 105 % | 400 | −3px |
| h2 | `3.5vw` | 120 % | 400 | −1px |
| h3 | `1.25rem` (20px) | 130 % | 400 | — |
| h4 | `1.125rem` (18px) | 140 % | 400 | — |
| h5 | `1rem` (16px) | 150 % | 700 | — |
| h6 | `0.9375rem` (15px) | 150 % | 700 | — |
| body | `0.9375rem` (15px) | 150 % | 400 | — |
| labels | `0.875rem` (14px) | 150 % | 400 | uppercase, Geist Mono |
| quotes | `1.25rem` (20px) | 150 % | 400 | — |
| boutons / liens | 15px | 150 % | 500 | — |

Les titres sont **fluides** (unités `vw`). Overrides mesurés :

| | ≥ 992px | 480–991px | ≤ 479px |
|---|---|---|---|
| h1 | 5.5vw | 9vw | 13vw |
| h2 | 3.5vw | 5vw | 8vw |

### Espacements

| Token | ≥ 992px | ≤ 991px |
|---|---|---|
| gouttière de section | 40px | 15px |
| gouttière moyenne | 30px | 30px |
| gouttière étroite | 20px | 20px |
| haut de section | 150px | 100px (80px ≤ 479) |
| bas de section | 250px | 150px (120px ≤ 479) |
| marges basses | xs 10 · s 20 · m 40 · l 100 | l → 60 |

### Rayons

`default 7px` · `boutons 40px` (pilule) · `labels 5px`

### Conteneur

Le site est **fluide, sans largeur maximale** : la `.container` occupe la largeur
de la fenêtre moins les gouttières (1360px à 1440, 1840px à 1920). Une colonne
étroite de **1000px centrée** (`.centered-wrapper`) porte la plupart des sections
centrées.

### Breakpoints

Les breakpoints Webflow : **479 / 767 / 991**. Traduits en Tailwind :
`ph: 480px`, `tb: 768px`, `dk: 992px` (mobile-first).

---

## 3. Fond fixe global

Présent sur toutes les pages sauf `/coming-soon`.

```
.fixed-background   position: fixed; inset: 0; z-index: -100
├── .lines-layer    absolute inset-0; display:flex; justify-content:space-around
│   └── .line ×6    1px de large, pleine hauteur, rgba(255,255,255,0.03)
└── .dots-layer     absolute inset-0; z-index: 1
    └── .dot ×6     8×8px, border-radius 100 %, #282828
```

Les 6 lignes sont réparties par `space-around` : à 1440px elles tombent sur
x = 120 / 360 / 600 / 840 / 1080 / 1320. Chaque point est centré sur une ligne, à
des hauteurs de **25 % / 50 % / 10 % / 75 % / 15 % / 85 %** de la fenêtre.

---

## 4. Composants identifiés

| Composant | Détails relevés |
|---|---|
| `Navbar` | hauteur 56px, padding 15/40, **statique** (défile avec la page), liens 15px/18 ls .25px, actif `#c9c9c9`, inactif `#fff`, `transition: color .2s`, dropdown « All Pages », burger < 992px |
| `Button` | pilule `radius 40px`, fond blanc, texte `#1e1e1e`, 15px/22.5 w500, padding 5/15, hauteur 40 |
| `TextLink` | « Learn more » + chevron, décalage du chevron au survol |
| `Label` | Geist Mono 14px uppercase + icône `label-icon.svg`, gap 10px |
| `SectionHeading` | label + h2 centré |
| `ExpertiseCard` | grille bordée 1px `#282828`, numérotée `01.` → `05.` |
| `IndustryPanel` | image 422×281 + titre + texte + bouton, carrousel horizontal |
| `StatCard` | carte `#262626` r7, texte haut / chiffre bas |
| `ProjectCard` | 2 variantes : vedette (claire, gradient) et standard (`#262626`) |
| `BlogCard` | image r7 + date + titre + « Learn more » |
| `TeamCard` | portrait 210×296, survol → nom + rôle |
| `Testimonial` | panneau gradient bleu + logo vertical + pagination à points |
| `LogoCloud` | grille 4×2 sur fond gradient pastel |
| `WorldMap` | carte en points + 3 cartouches bureaux |
| `Timeline` | 4 jalons, barre de progression pilotée au scroll |
| `Accordion` (FAQ) | 6 entrées numérotées, ouverture/fermeture animée |
| `NewsletterForm` | champ + bouton Submit, états succès/erreur |
| `ContactForm` | nom, société, taille, e-mail, message + select |
| `Footer` | 5 colonnes + séparateur + mentions |
| `CTASection` | panneau gradient pastel, texte sombre, r7 |
| `FixedBackground` | lignes + points (voir §3) |

---

## 5. Animations et interactions

| # | Animation | Mesures |
|---|---|---|
| 1 | Révélation au scroll | opacité 0→1 + `translateY` ~40px, une seule fois |
| 2 | **Carrousel industries** (accueil) | `.use-cases-animation-track` h2160, wrapper `sticky top:40`, 4 panneaux de 864px (pas 936px), translation horizontale de −2808px pilotée par le scroll |
| 3 | **Statistiques épinglées** (accueil, work) | `.stats-animation-track` h2700, wrapper `sticky`, 3 cartes montant en cascade depuis `translateY(+900px)` |
| 4 | Globe parallaxe | `.parallax-globe` 300×300, translation verticale lente |
| 5 | Timeline (about) | barre de progression verticale remplie au scroll |
| 6 | Compteurs | les chiffres clés apparaissent avec leur carte |
| 7 | Survol boutons | fond blanc → vert `#a7ffcb`, `transition: all` |
| 8 | Survol liens nav | couleur → `#c9c9c9`, 0.2s |
| 9 | Survol cartes projet/blog | zoom image ~1.05, chevron décalé |
| 10 | Survol membre d'équipe | superposition nom + rôle |
| 11 | Carrousel témoignages | 3 slides, pagination à points |
| 12 | Slider services | 5 panneaux, navigation par slides |
| 13 | Accordéon FAQ | hauteur animée |
| 14 | Menu mobile | burger → panneau plein écran |
| 15 | Progression de lecture (blog post) | barre + sommaire latéral |

Easing dominant relevé : `cubic-bezier(0.25, 0.1, 0.25, 1)` (défaut Webflow) et
`transition: color .2s` sur les liens.

---

## 6. Assets

93 fichiers récupérés depuis `cdn.prod.website-files.com` et stockés localement.
Les variantes responsives de Webflow (`-p-500`, `-p-1080`…) ont été écartées au
profit des originaux : Next.js régénère lui-même les tailles nécessaires.

| Dossier | Nb | Contenu |
|---|---|---|
| `public/images` | 63 | photos, gradients, cartes, projets, blog, équipe, motifs |
| `public/logos` | 22 | logo Strata (blanc + noir) et 20 logos clients |
| `public/icons` | 8 | label, timeline, réseaux sociaux, frame |

Aucune URL externe ne subsiste dans le rendu final.

### Table des assets

| Asset | Source | Destination | Utilisation |
|---|---|---|---|
| `strata-logo.svg` | website-files.com | `/logos/strata-logo.svg` | logo navbar + footer |
| `strata-logo-black.svg` | website-files.com | `/logos/strata-logo-black.svg` | page Coming Soon |
| `pastel-gradient-art---300px.webp` | website-files.com | `/images/…` | fond hero, CTA, logos clients |
| `home-hero.avif` | website-files.com | `/images/home-hero.avif` | visuel hero accueil |
| `hero-video-thumbnail.webp` | website-files.com | `/images/…` | vignette hero accueil |
| `earth.webp` / `earth.png` | website-files.com | `/images/…` | globe parallaxe + planisphère |
| `map-1/2/3.webp` | website-files.com | `/images/…` | cartouches bureaux |
| `modern-device-close-up.webp` | website-files.com | `/images/…` | industrie « Enterprises » |
| `smartphone-close-up.webp` | website-files.com | `/images/…` | industrie « Financial Institutions » |
| `smartwatch-close-up-1.webp` | website-files.com | `/images/…` | industrie « Healthcare » |
| `airport-directory-scene.webp` | website-files.com | `/images/…` | industrie « Public Sector » |
| `proj-1-exp.webp` … `proj-5-full.webp` | website-files.com | `/images/…` | vignettes + visuels projets |
| `blog-post-1..4.webp` / `-full.webp` | website-files.com | `/images/…` | vignettes + visuels articles |
| `team-1..6-2.webp` | website-files.com | `/images/…` | portraits équipe |
| `service-1/2/3/5.webp`, `service-slider-1..3.webp` | website-files.com | `/images/…` | page Services |
| `about-hero.webp`, `untitled-design-11.png`, `team.webp` | website-files.com | `/images/…` | page About |
| `professional-portrait.webp`, `colleagues-collaborating*.webp`, `professional-office-scene.webp`, `collaborative-office-meeting.webp` | website-files.com | `/images/…` | timeline About + Contact |
| `dotted-pattern.webp`, `animated-spiral.webp`, `dreamlike-abstract-motion.avif` | website-files.com | `/images/…` | motifs décoratifs |
| `blue-bg.webp`, `purple-bg.webp`, `red-bg.webp` | website-files.com | `/images/…` | fonds témoignages |
| `project-testimonial-1..5.webp` | website-files.com | `/images/…` | témoignages projets |
| 20 logos clients (`matter`, `noie`, `cowi`, `arkitema`, `combitherm`, `klimateco`, `viggo-energy`, `aprn`, `genan`, `baettr`, `norfalk`, `swipbox`, `gardit`, `foot`, `second-foundation`, `client-logo-1/2/3/5/6/8`) | website-files.com | `/logos/…` | bandeau logos clients |
| `label-icon.svg`, `timeline-icon.svg`, `frame-1.svg`, `li-black/white.svg`, `x-black/white.svg` | website-files.com | `/icons/…` | labels, timeline, réseaux sociaux |

---

## 7. Comportement responsive relevé

| Élément | ≥ 992px | 768–991px | ≤ 767px |
|---|---|---|---|
| Gouttière | 40px | 15px | 15px |
| Navigation | liens en ligne + dropdown | burger | burger |
| h1 | 5.5vw | 9vw | 9vw (13vw ≤ 479) |
| h2 | 3.5vw | 5vw | 5vw (8vw ≤ 479) |
| Grille expertise | 2 puis 3 colonnes | 2 colonnes | 1 colonne |
| Carrousel industries | horizontal épinglé | horizontal épinglé | empilé |
| Cartes stats | 3 en cascade | 2 colonnes | 1 colonne |
| Grille projets | vedette + 1, puis 3 | 2 colonnes | 1 colonne |
| Grille blog | 4 colonnes | 2 colonnes | 1 colonne |
| Équipe | 6 colonnes | 3 colonnes | 2 colonnes |
| Footer | 5 colonnes | 3 colonnes | 1–2 colonnes |

---

## 8. Méthode de vérification

1. Extraction des positions/styles de chaque élément textuel du site original.
2. Même extraction sur la réplique locale.
3. Diff automatique (position x/y, taille, graisse, interligne, letter-spacing,
   couleur, largeur) route par route et breakpoint par breakpoint.
4. Comparaison visuelle par captures appariées.
5. Itération jusqu'à convergence.

Le harnais de comparaison vit dans le répertoire de travail temporaire de la
session ; son résultat est consigné dans `REPLICATION_REPORT.md`.
