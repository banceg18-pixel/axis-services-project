# Kingsman Candy — site de vente

Site une page de Kingsman Candy avec boutique en ligne : 3 offres, promo de bienvenue, paiement par carte (Stripe) et repli WhatsApp, pages légales, page « merci », page 404.

Next.js 15 (App Router, React 19, TypeScript), animations GSAP + Lenis. Les pages sont pré-rendues en HTML statique ; une route serveur (`src/app/api/checkout`) crée les paiements Stripe.

## Déployer sur Hostinger (depuis GitHub)

Offre requise : un hébergement qui fait tourner les applications Node.js (Business / « Unlimited » ou Cloud).

1. hPanel → **Sites web** → **Ajouter un site web** → **Application web Node.js** → **Importer un dépôt Git**.
2. Connecter GitHub (installer l'application GitHub de Hostinger), choisir le dépôt `kingsmancandy_website`, branche `main`.
3. Réglages de build (Hostinger détecte Next.js) :

   | Réglage | Valeur |
   | --- | --- |
   | Framework / type | Next.js |
   | Version de Node.js | **22** (20 minimum) |
   | Commande de build | `npm run build` (script `build`) |
   | Dossier de sortie | `.next` |
   | Commande de démarrage | laisser Hostinger la gérer (`npm start` = `next start`) |

4. **Variables d'environnement** (avant le premier déploiement — voir `.env.example`) :

   | Variable | Exemple | Rôle |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://kingsman-candy.com` | adresse officielle (référencement, partages). Lue au build : redéployer après un changement |
   | `STRIPE_SECRET_KEY` | `sk_live_…` | clé secrète Stripe (paiement par carte) |
   | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_…` | clé publique Stripe |
   | `NEXT_PUBLIC_NOINDEX` | `1` | facultatif : cache le site aux moteurs de recherche. **À supprimer pour apparaître sur Google** |
   | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | `AbC123…` | facultatif : code de vérification Google Search Console (méthode « balise HTML ») |

   Sans les clés Stripe, le site fonctionne et les commandes passent par WhatsApp.

5. **Déployer**, puis relier le nom de domaine au site (hPanel → Domaines).

Chaque `git push` sur `main` redéploie automatiquement le site (Hostinger : déploiement automatique activé par défaut).

## Travailler en local

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de production
npx next start -p 4173
```

Clés locales : copier `.env.example` en `.env.local` (jamais envoyé sur GitHub).

## Vérifier

```bash
npm run typecheck
npm run lint
npm test           # Playwright (après npm run build) : liens, paiement, accessibilité, responsive
```

Audit responsive (toutes les pages × 21 tailles d'écran, serveur lancé sur le port 4173) :

```bash
node scripts/responsive-audit.mjs audit
```

## Images

Originaux dans `assets-src/provided/`, fichiers générés dans `assets-src/generated/`, variantes AVIF/WebP dans `public/media/` (versionnées : le build du serveur ne les régénère pas).

```bash
npm run images     # détourages, logo, teinte du hero, puis variantes + manifeste
```

- Sachet HD : `python scripts/cutout-sachet-hd.py`
- Fond du hero : `python scripts/grade-hero.py`
- Variantes et manifeste `src/content/media.generated.ts` : `node scripts/build-images.mjs`

Les noms de fichiers contiennent une empreinte du contenu (`hero-night-d1f9650a-1080.avif`) : une image remplacée change d'adresse, les navigateurs ne gardent jamais l'ancienne.

## Où modifier

- Textes du site, contact WhatsApp, e-mail : `src/content/kingsman.ts`
- Offres, prix, promo : `src/content/offers.ts` (partagé avec le paiement)
- Pages légales : `src/content/legal.ts`
- Couleurs, typographie, espacements : `src/styles/tokens.css`
- Sections : `src/sections/`

Informations encore attendues du client : `docs/informations-a-fournir.md`.

## Autre hébergement

Vercel : `npm run deploy` (projet `kingsman-candy`, voir `scripts/deploy.mjs` et `vercel.json`). Sur Vercel, l'offre gratuite est réservée à un usage non commercial.
