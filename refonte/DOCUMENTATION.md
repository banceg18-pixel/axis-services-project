# Refonte — Back-office « Quotes Generator »

> Réplique Laravel du back-office de devis de SimonTransit.

**Catégorie :** Plateformes métier
**Dossier dans le dépôt :** [`refonte/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/refonte)

## Présentation
Refonte du back-office « Quotes Generator » de SimonTransit : backoffice/ = application Laravel fonctionnelle à lancer en local. Un Composer autonome (composer.phar) est fourni dans _tools/. Audit et guide de déploiement inclus.

## Stack technique
`Laravel` · `PHP` · `Composer`

## Démarrage rapide
```bash
cd backoffice
php ../_tools/composer.phar install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan serve
```

## Configuration & accès
Aucune variable d'environnement n'est requise pour le fonctionnement de base.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/refonte/`.

## Déploiement
Serveur PHP/Laravel. Voir DEPLOIEMENT.md.

## Documentation complémentaire
- [README](./README.md)
- [Audit](./AUDIT.md)
- [Déploiement](./DEPLOIEMENT.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
