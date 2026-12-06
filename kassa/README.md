# Kassa

Plateforme non custodiale de paiement en USDT (TRC-20, TRON) pour commerçants : demandes de paiement, pages hébergées, vérification blockchain, commissions facturées périodiquement.

Statut : **MVP fonctionnel** — parcours complet de la demande de paiement à la vérification
blockchain, au calcul de la commission, à la facturation et au règlement. Backend (274 tests),
frontend (SPA React, 61 tests) et parcours de bout en bout opérationnels en mode test.
**Rien n'est encore prêt pour un lancement commercial** : le fournisseur blockchain de production,
le taux de commission réel, l'adresse de collecte des commissions et la validation réglementaire
et juridique restent à définir (voir [docs/DECISIONS.md](docs/DECISIONS.md)).

Structure : `backend/` (API Laravel + PostgreSQL + Redis), `frontend/` (SPA Vite/React),
`docker/` et `docker-compose.yml` (PostgreSQL, Redis, Mailpit pour le développement).

- Installation locale : [docs/INSTALLATION.md](docs/INSTALLATION.md)
- Déploiement : [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) · Sauvegarde et restauration : [docs/BACKUP.md](docs/BACKUP.md)
- Spécification produit : [docs/PRODUCT_SPECIFICATION.md](docs/PRODUCT_SPECIFICATION.md)
- Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Blockchain, paiements et commissions : [docs/BLOCKCHAIN_DESIGN.md](docs/BLOCKCHAIN_DESIGN.md)
- API REST : [docs/api/](docs/api/)
- Sécurité : [docs/SECURITY.md](docs/SECURITY.md)
- Design system : [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- Décisions : [docs/DECISIONS.md](docs/DECISIONS.md) · Plan : [docs/ROADMAP.md](docs/ROADMAP.md)
