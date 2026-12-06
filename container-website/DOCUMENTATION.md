# Simon Transit — Front headless WordPress

> Front Next.js headless pour Simon Transit (branché WordPress + Bridge).

**Catégorie :** Répliques & Sites vitrines
**Dossier dans le dépôt :** [`container-website/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/container-website)

## Présentation
Front-end Next.js headless de Simon Transit, alimenté par WordPress (REST/GraphQL), avec intégration de l'API Bridge et un back-office. Contact via Resend.

## Stack technique
`Next.js` · `React` · `TypeScript` · `Tailwind` · `WordPress headless` · `Bridge API`

## Démarrage rapide
```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`web/.env.example`](./web/.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/container-website/`.

## Déploiement
Vercel / Node + WordPress.

## Documentation complémentaire
- [Consignes agent](./web/AGENTS.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
