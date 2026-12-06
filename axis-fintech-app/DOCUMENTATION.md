# Axis Fintech — Comparateur de frais

> Comparateur de frais : web Next.js + application mobile Flutter.

**Catégorie :** Fintech & Crédit
**Dossier dans le dépôt :** [`axis-fintech-app/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/axis-fintech-app)

## Présentation
Comparateur de frais décliné en deux fronts : web/ (Next.js) et mobile/ (Flutter, Android / iOS / web). Phase « front d'abord » : les données proviennent de jeux fictifs (mock), sans API. Documentation produit dans docs/.

## Stack technique
`Next.js` · `Flutter / Dart` · `React` · `TypeScript`

## Démarrage rapide
```bash
# Web
cd web && npm install && npm run dev

# Mobile (Flutter)
cd mobile && flutter pub get && flutter run -d chrome
```

## Configuration & accès
Aucune variable d'environnement n'est requise pour le fonctionnement de base.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/axis-fintech-app/`.

## Déploiement
Web : Vercel/Node. Mobile : build Flutter (APK/iOS/web).

## Documentation complémentaire
- [README mobile](./mobile/README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
