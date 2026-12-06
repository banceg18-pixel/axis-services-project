# QuickConso — Crédit à la consommation

Site vitrine de **QuickConso**, destiné à la prospection : un crédit conso simple,
rapide et 100 % en ligne (prêt personnel, auto, travaux, projets, rachat, trésorerie).
Construit avec Next.js, avec une direction artistique propre (vert énergique, formes
arrondies, animations « pop »), distincte de tout autre projet.

## Stack
- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 3** — palette vert / encre / menthe / corail, coins arrondis, ombres douces
- **Framer Motion** — révélations « pop » (ressort), carrousel d'avis, accordéon FAQ, wizard animé
- **Playwright** — tests fonctionnels / responsive / animations
- `next/font/google` : **Space Grotesk** (display) + **Inter** (texte)

## Démarrage
```bash
npm install
npm run dev               # http://localhost:3001 (voir .claude/launch.json)
npm run assets:download   # (re)télécharge les images libres de droit
```

## Commandes
| Commande | Description |
|---|---|
| `npm run dev` | Serveur de dev |
| `npm run build` | Build de production (routes prérendues) |
| `npm run start` | Sert le build de production |
| `npm test` | Suite Playwright (build + serveur sur :3200) |
| `npm run assets:download` | (Re)télécharge les images |

## Parcours de conversion
- **Carte d'éligibilité** dans le hero : montant + durée → mensualité en direct.
- **Simulateur** détaillé (`/simulation`) avec anneau capital/intérêts.
- **Wizard de demande** pleine page (`/demande`) : 4 étapes animées (crédit → projet →
  profil → coordonnées) avec rail de progression, puis création du dossier + confirmation.

## Structure
```
app/            Routes (accueil, prets, simulation, demande, comment-ca-marche, faq,
                a-propos, blog, contact, legal, 404, icon.svg)
components/     ui, animations (Pop, Ticker), layout, sections, cards, demande (wizard)
data/           site, home, prets, blog, testimonials, faq, legal
lib/            types, images, submitForm
public/assets/  images + manifest.json
tests/          specs Playwright
```

## Jetons de design
- Vert `#12B886` (+ 600/700), encre `#0B1B17`, menthe `#F2FBF7` / `#E1F5EC`, corail `#FF6B4A`
- Boutons pill, cartes `rounded-3xl`, ombres douces, blobs animés

## Formulaires
Front pur : les envois (contact, demande, newsletter) passent par `lib/submitForm.ts`.
Définissez `NEXT_PUBLIC_FORM_ENDPOINT` (voir `.env.example`) pour brancher un back-end,
sinon l'interface déroule le cycle inactif → envoi → confirmation en local.

## Déploiement
Build Next.js standard : `npm ci && npm run build && npm run start`, ou déploiement
Vercel (framework détecté automatiquement). Renseignez `NEXT_PUBLIC_FORM_ENDPOINT` si
besoin. Personnalisez coordonnées, numéro ORIAS, TAEG et chiffres (exemples) avant mise
en ligne. Un crédit vous engage et doit être remboursé.
