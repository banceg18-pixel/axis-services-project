# KASSA — Système de caisse (POS)

> Point de vente : backend Laravel + front React, dockerisé.

**Catégorie :** Plateformes métier
**Dossier dans le dépôt :** [`kassa/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/kassa)

## Présentation
Système de caisse / point de vente : backend API Laravel (PHP) et frontend React (Vite, React Query, React Router, Recharts, génération de QR). Environnement Docker (docker-compose) fourni, avec une référence de design.

## Stack technique
`Laravel` · `PHP` · `React` · `Vite` · `React Query` · `Docker`

## Démarrage rapide
```bash
# Tout en Docker
docker compose up --build

# ou manuellement :
cd backend && composer install && cp .env.example .env && php artisan key:generate && php artisan migrate && php artisan serve
cd ../frontend && npm install && npm run dev
```

## Configuration & accès
Variables d'environnement — modèle(s) fournis :
- [`backend/.env.example`](./backend/.env.example)

Copiez chaque `.env.example` en `.env` / `.env.local`, puis renseignez les valeurs.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/kassa/`.

## Déploiement
Docker (backend Laravel + front statique).

## Documentation complémentaire
- [README backend (Laravel)](./backend/README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
