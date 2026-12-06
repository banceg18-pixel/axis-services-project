# Kingsman Candy — Boutique one-page

> Site une page avec boutique, paiement Stripe + repli WhatsApp.

**Catégorie :** E-commerce & Boutiques
**Dossier dans le dépôt :** [`kingsman/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/kingsman)

## Présentation
Site one-page de Kingsman Candy : 3 offres, promo de bienvenue, paiement par carte (Stripe) avec repli WhatsApp, pages légales, page « merci » et 404. Pages pré-rendues en statique ; une route serveur crée les paiements Stripe. Animations GSAP + Lenis.

## Stack technique
`Next.js 15` · `React 19` · `TypeScript` · `GSAP` · `Lenis` · `Stripe`

## Démarrage rapide
```bash
npm install
cp .env.example .env.local   # clés Stripe + WhatsApp
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`.env.example`](./.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/kingsman/`.

## Déploiement
Hostinger (hébergement Node.js) depuis GitHub. Voir README.md.

## Documentation complémentaire
- [README d'origine (déploiement Hostinger)](./README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
