# Sauvegarde et restauration

Kassa est **non custodial** : la plateforme ne détient pas les fonds. Les données critiques sont
donc comptables et opérationnelles (comptes, demandes, paiements constatés, commissions, factures,
règlements, journal d'audit), pas des clés de dépense. Aucune clé privée de commerçant n'est stockée,
donc aucune sauvegarde ne doit jamais en contenir.

## 1. Ce qu'il faut sauvegarder

| Élément | Contenu | Fréquence recommandée |
| --- | --- | --- |
| **PostgreSQL** | Toute la vérité métier et comptable | Continu (WAL) + dump quotidien |
| **Secrets d'environnement** | `.env`, clés API fournisseur, `APP_KEY` | À chaque changement, hors base |
| **Fichiers de stockage** | `backend/storage/app` (exports, pièces jointes éventuelles) | Quotidien |
| **Journaux** | `backend/storage/logs` | Selon la politique de rétention |

Redis (files d'attente, cache, sessions) est **reconstituable** : pas besoin de le sauvegarder pour
la cohérence des données. Les jobs en attente seront régénérés par le planificateur ; une perte de
Redis n'altère pas la comptabilité (idempotence, contraintes d'unicité, réconciliation périodique).

## 2. Sauvegarde PostgreSQL

Dump logique quotidien (format compressé, restaurable table par table) :

```bash
pg_dump --format=custom --no-owner --dbname="$DATABASE_URL" --file="kassa-$(date +%F).dump"
```

Pour un objectif de point de restauration (RPO) court, activez l'archivage WAL et le PITR
(Point-In-Time Recovery) au niveau du cluster PostgreSQL, en plus du dump quotidien.

- Chiffrez les sauvegardes au repos et en transit.
- Stockez-les hors du serveur applicatif (autre région/fournisseur).
- Conservez plusieurs générations (ex. 7 quotidiennes, 4 hebdomadaires, 12 mensuelles).
- **Testez régulièrement la restauration** sur un environnement isolé : une sauvegarde non testée
  n'est pas une sauvegarde.

## 3. Restauration

```bash
# Base vide dédiée, puis restauration
createdb kassa_restore
pg_restore --no-owner --dbname=kassa_restore kassa-AAAA-MM-JJ.dump
```

Après restauration :

1. Pointez `DB_*` vers la base restaurée (ou renommez-la) et videz les caches :
   `php artisan config:clear && php artisan cache:clear`.
2. Vérifiez l'intégrité comptable : la réconciliation périodique (`payments:reconcile`) et
   `RetryPendingSettlements` rattraperont les événements blockchain survenus pendant l'incident, car
   la vérification est **idempotente** et s'appuie sur les hash de transaction (aucun double traitement).
3. Contrôlez le journal d'audit et les compteurs (demandes, paiements confirmés, commissions) avant
   de rouvrir le service.

## 4. Secrets

- `APP_KEY` chiffre les données sensibles (dont les secrets 2FA) : **sa perte rend ces données
  illisibles**. Sauvegardez-le séparément et de façon sécurisée. Ne le changez pas après coup sans
  procédure de rechiffrement.
- Les clés API fournisseur (TronGrid) et SMTP sont restaurées depuis le gestionnaire de secrets,
  jamais depuis un dump de base.

## 5. Avant une migration

Toute migration de schéma en production est précédée d'une sauvegarde fraîche **et vérifiée**.
Ne lancez jamais de migration destructive sans sauvegarde validée et accord explicite
(voir [DEPLOYMENT.md](DEPLOYMENT.md) § Retour arrière).
