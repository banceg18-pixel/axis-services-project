# Rapport de validation — QuickConfort

Construit et vérifié le 2026-10-23.

## Routes
- **30 routes de contenu** + 404, toutes prérendues au build
  (`npm run build` → 34 entrées, dont `_not-found` et `icon.svg`).
- Chargement direct et rechargement vérifiés.

## Contenu
- Tout le contenu est rédigé pour QuickConfort (courtage en prêt immobilier),
  en français : 8 solutions, 6 conseillers, 7 articles, témoignages, mentions
  légales et politique de confidentialité (IOBSP / ORIAS, avertissement crédit, RGPD).
- Cibles des compteurs : **15 ans / 5000+ / 22+ / 98%**.

## Assets
- Images libres de droit (Unsplash) en rapport avec le domaine + portraits
  professionnels, dans `public/assets/images/` — régénérables via
  `npm run assets:download`. Voir `public/assets/manifest.json`.
- Logo : emblème QuickConfort (tuile + maison + porte bleue), bitonal via la prop
  `tone`. Favicon `app/icon.svg`.
- Polices : DM Sans, Geist, Inter.

## Fidélité de design
| Propriété | Valeur |
|---|---|
| Largeur de contenu | 1216px |
| H1 | 64px / 500 / −0.02em |
| H2 | 48px / 500 / −0.02em |
| Corps | 18px / 1.5 |
| Eyebrow | 16px / 500 |
| Palette | #001E40 / #012988 / #F8FAFF / #EDF3FF / #8697AA |
| Boutons | coins droits, survol à deux couches |

## Fonctionnalités de prospection
- **Simulateur** de prêt (mensualité, coût des intérêts, coût total) — calcul par
  formule d'amortissement, formaté en euros. ✓ (testé)
- **Demande de financement** en 3 étapes avec validation par étape et confirmation. ✓ (testé)
- **Bandeau partenaires** (réseau de banques, en texte).

## Interactions vérifiées
- Chaque CTA pointe vers une vraie destination.
- Nav desktop, logo→accueil, liens du pied de page → bonnes routes.
- Hamburger mobile : ouverture / navigation / fermeture Échap.
- Actualités : filtre, recherche, voir plus.
- Formulaires : validation requise + e-mail, soumission → confirmation.
- Focus visible, éléments sémantiques.

## Tailles d'écran
Desktop 1440×900, Tablette 768×1024, Mobile 390×844 (+ 375 menu mobile).
Aucun débordement horizontal (asserté dans `tests/responsive.spec.ts`).

## Résultats des tests automatisés
**73 / 73 réussis** (Playwright · Chromium · build de production · 2026-10-23).

| Spec | Tests | Couverture |
|---|---|---|
| `routes.spec.ts` | 32 | 30 routes (statut, `<h1>`, footer), 404, rechargement |
| `navigation.spec.ts` | 4 | Nav desktop, logo→accueil, pied de page, hamburger |
| `interactions.spec.ts` | 8 | CTA, carte→détail, filtre/recherche/voir plus, contact |
| `simulation.spec.ts` | 3 | Simulateur, blocage étape 1, parcours 3 étapes |
| `animations.spec.ts` | 3 | Compteurs, révélation au scroll, reduced-motion |
| `responsive.spec.ts` | 23 | Pas de débordement sur 7 pages × 3 largeurs, mode de nav |

## Limites connues
- **Formulaires** : envoi simulé par défaut (`lib/submitForm.ts`) ; brancher
  `NEXT_PUBLIC_FORM_ENDPOINT` pour un envoi réel.
- **Voir plus (actualités)** : pagination des 7 articles par pages de 4.
- **Données d'exemple** : coordonnées, numéro ORIAS et chiffres sont des exemples
  à personnaliser avant mise en ligne.

## Reproduire
```bash
npm install
npm run build     # vérifie la compilation et le prérendu
npm test          # suite fonctionnelle / responsive / animations
```
