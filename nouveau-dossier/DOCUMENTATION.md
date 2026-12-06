# Maison Joubert — Boutique (maisonjoubert.shop)

> Boutique Next.js + WordPress headless, déploiement VPS.

**Catégorie :** E-commerce & Boutiques
**Dossier dans le dépôt :** [`nouveau-dossier/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/nouveau-dossier)

## Présentation
Boutique en ligne maisonjoubert.shop : front Next.js et administration WordPress headless. Génération de catalogue, codes-barres (bwip-js), factures PDF (pdfkit), e-mails (nodemailer). Runbook de mise en production sur VPS Hostinger (Cloudflare + Nginx + systemd) fourni.

## Stack technique
`Next.js` · `WordPress headless` · `Nodemailer` · `pdfkit` · `bwip-js` · `Swiper`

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

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/nouveau-dossier/`.

## Déploiement
VPS Hostinger (Nginx + systemd + Cloudflare). Voir deploy/README.md.

## Documentation complémentaire
- [Runbook de déploiement](./deploy/README.md)
- [Backend](./BACKEND.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
