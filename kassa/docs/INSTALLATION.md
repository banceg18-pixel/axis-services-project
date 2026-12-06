# Kassa — Installation locale

## Prérequis

| Outil | Version testée | Rôle |
|---|---|---|
| PHP | 8.3 (extensions `pdo_pgsql`, `pgsql`, `bcmath`, `intl`, `mbstring`, `openssl`) | Backend Laravel 13 |
| Composer | 2.10 | Dépendances PHP |
| Node.js / npm | 24 / 11 | Frontend Vite |
| Docker Desktop | 29 | PostgreSQL 16, Redis 7, Mailpit |

L'extension PHP `redis` n'est pas requise : le backend utilise le client `predis` (PHP pur).

## 1. Services (PostgreSQL, Redis, Mailpit)

```bash
docker compose up -d
```

Crée les bases `kassa` (développement) et `kassa_test` (tests automatisés). Interface e-mails : http://localhost:8025.
Le mot de passe PostgreSQL local par défaut (`kassa_local_only`) ne sert qu'en local ; il peut être changé avec `KASSA_DB_PASSWORD`.

## 2. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

API : http://localhost:8000 (racine : identification de l'API, `/up` : santé).

Par défaut, `KASSA_TRON_PROVIDER=null` : aucune surveillance blockchain, donc aucun paiement ne peut être confirmé. Voir `docs/BLOCKCHAIN_DESIGN.md` pour configurer un fournisseur.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Interface : http://localhost:5173. Les appels `/api` et `/sanctum` sont relayés vers le backend (même origine pour les cookies de session).

npm 11 bloque par défaut les scripts d'installation ; `esbuild` fonctionne sans son script `postinstall`, aucune approbation n'est nécessaire.

## 4. Tests et qualité

| Commande | Dossier | Vérifie |
|---|---|---|
| `vendor/bin/pest` | backend | Tests unitaires et d'intégration (base `kassa_test` requise pour les tests qui touchent la base) |
| `vendor/bin/pint --test` | backend | Style PHP |
| `npm test` | frontend | Tests Vitest |
| `npm run lint` | frontend | ESLint |
| `npm run build` | frontend | Typage strict + build de production |

## 5. Arborescence

```
backend/            API Laravel (config métier : config/kassa.php)
frontend/           SPA React + Vite (tokens : src/design-system/tokens.css)
design-reference/   Copie en lecture seule du design system de référence
docker/             Scripts d'initialisation des services
docs/               Spécifications, architecture, décisions
```
