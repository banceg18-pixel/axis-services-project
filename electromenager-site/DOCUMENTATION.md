# TATOS — Boutique d'électroménager

> Boutique e-commerce complète, front Next.js + admin WordPress headless.

**Catégorie :** E-commerce & Boutiques
**Dossier dans le dépôt :** [`electromenager-site/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/electromenager-site)

## Présentation
Boutique en ligne d'électroménager de bout en bout : catalogue, recherche, panier avec livraison calculée selon la distance, comptes clients, commande, paiement carte (Stripe) ou à la livraison, factures, avis, messages, newsletter. Front Next.js, base de données (Prisma/PostgreSQL), authentification (NextAuth), administration via WordPress headless.

## Stack technique
`Next.js` · `Prisma` · `PostgreSQL` · `NextAuth` · `Stripe` · `WordPress headless` · `Nodemailer`

## Démarrage rapide
```bash
npm install
cp .env.example .env.local   # renseigner les valeurs
npm run db:generate && npm run db:migrate && npm run db:seed
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`.env.example`](./.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/electromenager-site/`.

## Déploiement
Vercel / Hostinger. Base PostgreSQL (Neon). Voir docs/.

## Documentation complémentaire
- [README d'origine](./README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
