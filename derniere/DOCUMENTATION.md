# Comptoir de l'Or — Réplique (WordPress headless)

> Réplique frontend fidèle de comptoirdelor.be, prête pour WP headless.

**Catégorie :** Répliques & Sites vitrines
**Dossier dans le dépôt :** [`derniere/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/derniere)

## Présentation
Réplique frontend fidèle et testée de comptoirdelor.be, architecturée comme un template WordPress headless (Next.js App Router). Cotation des métaux et paiement via fournisseurs abstraits. Base de développement : hors production le site est en noindex/nofollow.

## Stack technique
`Next.js` · `TypeScript` · `Zod` · `Zustand` · `Swiper`

## Démarrage rapide
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`.env.example`](./.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/derniere/`.

## Déploiement
Vercel / Node + source de contenu WordPress.

## Documentation complémentaire
- [README d'origine](./README.md)
- [Mission](./Mission.md)
- [Avancement](./PROGRESS.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
