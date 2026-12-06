# Composants — QuickConfort

## Layout
- `Header` — logo + nav desktop + bouton « Simuler mon prêt ». Transparent (texte/logo blancs) sur le hero sombre de l'accueil ; fond blanc (texte/logo navy) sur les pages internes.
- `MobileMenu` — overlay hamburger (composant client, `framer-motion`).
- `Footer` — bandeau CTA (« Votre projet immobilier commence par une simulation. ») sur image, puis pied de page navy avec Liens utiles / Nos solutions / Informations / Réseaux, mentions IOBSP-ORIAS et avertissement crédit.

## Primitives UI (`components/ui/`)
- `LogoMark` — emblème SVG : tuile arrondie + maison en réserve + porte bleue. Prop `tone` (`navy` | `white`) pour l'adaptation fond clair / fond sombre.
- `Logo` — `LogoMark` + wordmark « QuickConfort » ; prop `tone`.
- `Button` — coins droits, survol à deux couches + flèche optionnelle. `variant: "primary" (#012988) | "light" (#F8FAFF) | "outline" | "ghost"`.
- `SectionLabel` — eyebrow avec filet (« — Nos solutions »).
- `icons` — flèches, menu, réseaux, téléphone/mail/épingle, étoile.

## Primitives d'animation (`components/animations/`)
- `Reveal` — fondu + translateY à l'entrée dans le viewport (une fois).
- `Stagger` / `StaggerItem` — révélation orchestrée des enfants.
- `CountUp` — compteur animé vers une cible (respecte `prefers-reduced-motion`).

## Sections (`components/sections/`)
- Accueil : `Hero`, `Partners`, `AboutIntro` (+ `Stats`), `ExpertiseTeaser`, `Simulator`, `StepsSection` (parcours), `TeamTeaser`, `CtaBand`, `Testimonials`, `NewsTeaser`.
- Spécifiques : `Simulator` (calculateur de mensualité interactif, curseurs + répartition capital/intérêts), `Partners` (marquee de logos de banques), `PageHero`, `SectionHeader`, `ContactForm`, `Newsletter`, `NewsExplorer`.
- Demande (`components/demande/`) : `DemandeModal` (demande de financement en modale animée, 3 étapes) et `DemandeFlow` (bouton déclencheur réutilisable).

## Cartes (`components/cards/`)
- `ExpertiseCard` — image + titre + accroche + CTA → `/solutions/<slug>`.
- `TeamCard` — portrait + nom + rôle → `/conseillers/<slug>`.
- `NewsCard` — vignette + catégorie + date + titre + « Lire l'article » → `/actualites/<slug>` ; variante `featured`.

## Données (`data/`)
- `site.ts` (nav, pied de page, coordonnées, réseaux, `CONSULT_HREF`), `expertise.ts` (8 solutions), `team.ts` (6 conseillers), `news.ts` (7 articles), `testimonials.ts`, `legal.ts` (mentions légales + confidentialité), `partners.ts`, `home.ts` (stats, parcours, valeurs).
