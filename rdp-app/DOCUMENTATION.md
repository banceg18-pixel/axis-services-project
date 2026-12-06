# RDPFlex — Location de serveurs RDP

> Plateforme de location de serveurs Windows (RDP) à la demande.

**Catégorie :** Plateformes métier
**Dossier dans le dépôt :** [`rdp-app/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/rdp-app)

## Présentation
Plateforme complète : site public, tunnel de commande, paiement (Stripe), création automatique des serveurs chez les fournisseurs, espace client et back-office. Next.js (App Router, next-intl), Prisma/PostgreSQL, authentification (better-auth), file de jobs (pg-boss), e-mails (Resend/React Email), vidéos motion (Remotion, apps/videos). Dockerisé.

## Stack technique
`Next.js` · `Prisma` · `PostgreSQL` · `better-auth` · `Stripe` · `pg-boss` · `Remotion` · `Docker`

## Démarrage rapide
```bash
npm install
cp .env.example .env     # renseigner les valeurs
npm run db:generate && npm run db:migrate && npm run db:seed
npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`.env.example`](./.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/rdp-app/`.

## Déploiement
Docker / Vercel + PostgreSQL. Voir docs/ et deploy/.

## Documentation complémentaire
- [Cahier des charges](./docs/RDPFLEX_SPEC.md)
- [Audit phase 0](./docs/PHASE0_AUDIT.md)
- [Design system](./docs/DESIGN_SYSTEM.md)
- [README d'origine](./README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
