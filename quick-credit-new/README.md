# QuickConfort — Courtier en prêt immobilier

Site vitrine de **QuickConfort**, un courtier en prêt immobilier, destiné à la
prospection client. Construit avec Next.js, il présente les solutions de
financement, l'équipe de conseillers, un blog, et deux parcours de conversion :
un **simulateur de prêt** et une **demande de financement** en plusieurs étapes.

> Base technique : ce projet est parti d'un template de site professionnel,
> entièrement rebrandé et réécrit pour le domaine du courtage immobilier. La
> charte graphique (bleu marine / bleu) a été conservée ; tout le contenu, les
> routes, le logo, les images et les workflows sont propres à QuickConfort.

## Stack
- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 3** (jetons de design : navy / blue / ice / muted)
- **Framer Motion** pour les révélations au défilement, les staggers, les
  compteurs animés et le menu mobile
- **Playwright** pour les tests fonctionnels / responsive / animations
- `next/font/google` : **DM Sans** (principal), **Geist** (chiffres), **Inter**

## Démarrage
```bash
npm install
npm run dev               # http://localhost:3000
```
Les images sont versionnées dans `public/assets/images`. Pour les
re-télécharger (images libres de droit Unsplash + portraits) :
```bash
npm run assets:download   # scripts/download-images.mjs
```

## Commandes
| Commande | Description |
|---|---|
| `npm run dev` | Serveur de dev (http://localhost:3000) |
| `npm run build` | Build de production (toutes les routes sont prérendues) |
| `npm run start` | Sert le build de production |
| `npm test` | Suite Playwright (build + serveur sur :3100) |
| `npm run test:ui` | Playwright en mode UI |
| `npm run assets:download` | (Re)télécharge les images dans `public/assets/images` |

## Structure du projet
```
app/                       Routes App Router & layout
  page.tsx                 Accueil
  a-propos/                À propos
  solutions/               Liste + [slug] détail (8 solutions de financement)
  conseillers/             Liste + [slug] détail (6 conseillers)
  actualites/              Liste (filtre/recherche/voir plus) + [slug] (7 articles)
  simulation/              Simulateur + demande de financement (3 étapes)
  contact/                 Formulaire de contact
  legal/[slug]/            Mentions légales, Politique de confidentialité
  not-found.tsx            404 personnalisée
  icon.svg                 Favicon (emblème QuickConfort)
components/
  layout/                  Header, MobileMenu, Footer
  ui/                      Logo + LogoMark (emblème SVG), Button, SectionLabel, icons
  animations/              Reveal, Stagger, CountUp (compatibles reduced-motion)
  sections/                Hero, Partners (marquee), AboutIntro, Stats, StepsSection,
                           teasers, Simulator, CtaBand, Testimonials, Newsletter,
                           ContactForm, NewsExplorer
  demande/                 DemandeModal (demande en modale animée), DemandeFlow (déclencheur)
  cards/                   ExpertiseCard (solutions), TeamCard, NewsCard
data/                      Contenu (site, home, expertise=solutions, team, news,
                           testimonials, legal, partners)
lib/                       types, carte d'images, service submitForm
public/assets/             Images + manifest.json
docs/reference-audit/      Documentation interne (routes, composants, assets, …)
tests/                     Specs Playwright
```

## Jetons de design
- Navy `#001E40`, bleu marque `#012988`, ice `#F8FAFF` / `#EDF3FF`, muted `#8697AA`
- Conteneur de contenu 1216px
- H1 64px · H2 48px (graisse 500, interlettrage −0.02em) · corps 18px/1.5 · eyebrow 16px
- Boutons à coins droits avec effet de survol à deux couches

## Logo
Emblème **QuickConfort** : une tuile arrondie bleu marine renfermant une maison
en réserve et une porte bleue (symbole immobilier + accès à la propriété). Il est
bitonal via la prop `tone` (`LogoMark`), lisible sur fond clair (tuile navy) comme
sur le hero sombre (tuile blanche). Le favicon reprend le même emblème
(`app/icon.svg`).

## Formulaires / services externes
L'application est un front pur. Les envois (contact, newsletter, demande de
financement, simulateur) passent par un service unique et configurable,
[`lib/submitForm.ts`](lib/submitForm.ts) : définissez `NEXT_PUBLIC_FORM_ENDPOINT`
pour poster vers votre back-end, sinon l'interface déroule le cycle complet
inactif → envoi → confirmation en local. Rien n'est présenté comme « envoyé » à un
serveur qui ne l'a pas reçu.

## Images
Photos libres de droit (Unsplash, licence libre sans attribution requise) en
rapport avec le domaine (biens immobiliers, clés, rendez-vous conseiller) et
portraits professionnels pour l'équipe. Régénérables via
[`scripts/download-images.mjs`](scripts/download-images.mjs). Voir
`public/assets/manifest.json`.

## Conformité
Site de courtage : les mentions légales et la politique de confidentialité
couvrent le statut d'intermédiaire (IOBSP / ORIAS), l'avertissement crédit
réglementaire et le RGPD. Les coordonnées, numéros et chiffres sont des exemples à
personnaliser avant mise en ligne.

## Déploiement
Application Next.js 15 standard — aucun service serveur requis (front pur).

1. Variables d'environnement : copiez `.env.example` et renseignez
   `NEXT_PUBLIC_FORM_ENDPOINT` si vous branchez un back-end de réception des formulaires.
2. Build : `npm run build` (prérendu statique de toutes les routes).
3. Lancement : `npm run start` (Node) ou déploiement sur une plateforme compatible Next.js.

**Vercel (recommandé)** : importez le dépôt, framework « Next.js » détecté
automatiquement, ajoutez la variable d'environnement, puis déployez.

**Node / conteneur** : `npm ci && npm run build && npm run start` (le serveur écoute
sur `$PORT`, 3000 par défaut). Les images sont servies localement depuis
`public/assets/` — aucun domaine distant à autoriser.

Avant la mise en ligne : personnalisez les coordonnées, le numéro ORIAS et les
chiffres (exemples), et vérifiez `npm run build` + `npm test`.

## Documentation
Voir [`docs/reference-audit/`](docs/reference-audit/) (routes, composants, assets,
interactions, animations, responsive, matrice de tests) et le
[rapport de validation](docs/reference-audit/validation-report.md).
