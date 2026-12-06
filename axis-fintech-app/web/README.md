# Saro — reproduction Next.js

Reproduction fidèle (mesurée, pas approximée) du site <https://sarofinance.framer.website/>, construit à l’origine avec le template Framer gratuit **« Saro »** de Viyako Design. Toutes les pages (accueil, 6 produits, tarifs, solutions + 6 études de cas, clients, à propos, blog + 13 articles, contact, confidentialité, conditions, 404) sont rendues en export statique avec Next.js (App Router, TypeScript), `motion` et des CSS Modules.

> **Contenu de démonstration.** Tous les textes, chiffres, entreprises, personnes, témoignages, bureaux, tarifs et promesses financières viennent du template et sont **fictifs**. Ils sont marqués `demo: true` dans `content/` et `src/data/`. Rien ne doit être publié tant que `npm run check:launch` ne passe pas.

## Installation

```bash
npm install
npx playwright install chromium   # navigateur pour les scripts de capture et de comparaison
```

## Lancement

```bash
npm run dev     # serveur de développement sur http://localhost:3000
npm run build   # export statique dans out/
```

## Scripts de vérification

| Commande | Rôle |
| --- | --- |
| `npm run har` | Enregistre une archive HAR de l’original (référence figée dans `reference/har/`). |
| `npm run determinism` | Vérifie que deux rendus successifs d’une même page sont identiques au pixel près (le harnais est fiable). |
| `npm run extract` | Extrait chaque page de l’original en arbre JSON dans `src/generated/pages/` (les 3 breakpoints). |
| `npm run assets` | Télécharge et indexe les images, polices et médias dans `public/assets/`. |
| `npm run compare` | Compare captures de l’original et du clone (pixelmatch) et écrit les écarts dans `compare/`. |
| `npm run test:e2e` | Tests fonctionnels du clone (navigation, formulaires, interactions). |
| `npm run test:diff` | Scénarios différentiels joués à l’identique sur l’original et le clone. |
| `npm run check:launch` | Liste tout ce qui ne doit pas être publié tel quel (démo, chiffres, coordonnées de l’auteur…) ; échoue tant qu’il en reste. |

`node scripts/data.mjs` régénère la couche de données (`content/`, `src/data/`) depuis les arbres extraits ; il se relance sans risque.

Machine de développement à 3,8 Go de RAM : les scripts Playwright tournent **un navigateur à la fois**.

## Configuration

- `src/data/site.config.ts` : nom, URL de production, e-mail de contact, liens réseaux sociaux (tous marqués `// TODO: remplacer`), crédit « Built by Viyako » (à conserver).
- `NEXT_PUBLIC_FORM_ENDPOINT` : URL qui reçoit les envois des formulaires (contact, newsletter). À définir dans `.env.local` ; vide, les formulaires ne sont pas envoyés.
- Couleurs : `src/styles/tokens.css`.
- Autres données : `src/data/pricing.ts`, `faq.ts` (par page), `team.ts` (équipe + investisseurs), `testimonials.ts`, `careers.ts`, `offices.ts`.

Les prix du mode **Yearly** sont ceux lus dans l’arbre ; ceux du mode **Monthly** sont « à relever à l’interaction » (voir `src/data/pricing.ts`).

## Ajouter un article ou une étude de cas

1. Créer `content/blog/<slug>.md` (ou `content/solutions/<slug>.md`) en copiant le frontmatter d’un fichier existant : titre, catégorie, date, temps de lecture, auteur, chapeau, image de couverture (`/assets/...`) ; pour une étude de cas : entreprise, industrie, taille, siège, produits, 3 indicateurs, citation.
2. Écrire le corps en Markdown avec la même structure que les articles existants (`##` sections, `###` sous-sections, listes, `####` pour les citations mises en avant).
3. Mettre l’image de couverture dans `public/assets/images/`.

Le rendu actuel lit les arbres de `src/generated/pages/` (routes listées par `src/lib/pages.ts`) : un nouvel article n’apparaît que lorsque les gabarits blog/solutions lisent `content/` (voir `docs/PROGRESS.md`).

## Préchargeur et mini-jeu 404

Les réglages du préchargeur (« Page Loader ») et du mini-jeu « Break the 404 » (commandes, meilleur score dans `localStorage`, paramètres) sont documentés dans [`docs/COMPOSANTS-CODE.md`](docs/COMPOSANTS-CODE.md).

## Template et licence

Source : template Framer gratuit **Saro** de **Viyako Design**, publié sur le Framer Marketplace sous licence *Limited*.

- **Autorisé** : l’utiliser et le modifier dans ses propres projets, y compris commerciaux ; pour des clients s’il est intégré à un produit plus large.
- **Interdit** : le revendre, le redistribuer, le publier comme ressource autonome (template, kit, fichier source), s’en servir pour créer des templates concurrents, ou le présenter comme une création originale.
- **Crédit** : garder la mention « Built by Viyako » dans le pied de page.

Polices : Switzer (Fontshare, ITF Free Font License), Inter / Inter Display (OFL), Geist Mono (OFL).
