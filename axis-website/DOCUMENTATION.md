# Strata — Réplique (template technologie)

> Réplique fidèle en Next.js du template Webflow « Strata ».

**Catégorie :** Répliques & Sites vitrines
**Dossier dans le dépôt :** [`axis-website/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/axis-website)

## Présentation
Reproduction Next.js du template Webflow Strata (secteur technologie), avec un parcours de réservation relié à Resend (e-mail) et à Google Calendar. Audit et rapport de réplication fournis.

## Stack technique
`Next.js` · `TypeScript` · `Framer Motion` · `Resend` · `Google Calendar`

## Démarrage rapide
```bash
npm install
cp .env.example .env.local   # Resend + Google Calendar
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`.env.example`](./.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/axis-website/`.

## Déploiement
Vercel / Node.js.

## Documentation complémentaire
- [Audit de réplication](./REPLICATION_AUDIT.md)
- [Rapport de réplication](./REPLICATION_REPORT.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
