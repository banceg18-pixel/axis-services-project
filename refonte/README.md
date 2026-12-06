# Refonte — Back office « Quotes Generator » (SimonTransit)

Ce dossier contient :

| Dossier | Rôle |
|---|---|
| `backoffice/` | **La réplique** du back office (application Laravel fonctionnelle, à lancer en local). |
| `_reference_original/` | Référence de l'existant : [`SPEC.md`](_reference_original/SPEC.md) (cartographie complète) + `pages/` (HTML brut capturé de chaque page de production). |
| `_tools/` | `composer.phar` (Composer autonome, pas besoin de l'installer). |

## Stack (identique à l'original)
Laravel 13 (PHP 8.3) · Blade · Tailwind CSS (CDN) · Alpine.js · Chart.js · SortableJS · PDF via DomPDF.
Base de données locale : **SQLite** (`backoffice/database/database.sqlite`) — zéro configuration.

## Lancer la réplique

```bash
php backoffice/artisan serve
```

Puis ouvrir **http://localhost:8000**.

- **Connexion :** `contacts@simontransit.fr` / `password`
- Données de démo : la société « Simon Transit », 1 admin, 2 clients et 2 devis importés (WC-14465, WC-14407), fidèles à la production.

Pour repartir de zéro :

```bash
php backoffice/artisan migrate:fresh --seed
```

## Ce qui est répliqué (fonctionnel en local)
- **Authentification** (login admin, session, déconnexion).
- **Dashboard** : KPIs, statistiques devis, devis récents, actions rapides.
- **Devis** : liste filtrée/triée, détail, création manuelle (recherche/ajout produits, TVA Pro/FR/DE, remise, livraison, acompte, langue FR/DE), suppression, bascule de langue.
- **PDF** (DomPDF) : aperçu + téléchargement, branding société, FR/DE, HT/TTC. *(Un gabarit soigné est fourni ; les 8 variantes de l'original — Titan Pro, Premium 2026, etc. — sont sélectionnables et peuvent être déclinées visuellement lors de la refonte.)*
- **Clients** : liste, recherche, fiche, création/édition, type particulier/pro (bascule AJAX).
- **Paramètres** : config de la société active (entreprise, conditions PDF FR/DE, template, branding, modèles d'e-mail, RIB, barèmes de livraison), profils multi-société.
- **Sociétés** : CRUD multi-société, activation, réinitialisation, tests SMTP / WooCommerce.
- **Utilisateurs** : liste, création (société assignée), édition, changement de mot de passe.
- **Système** : édition `.env` (SMTP, WooCommerce, App), outils (cache, images, reset, tests).
- **Espace client public** `/quote/{token}` : page tokenisée, accepter / refuser, états (expiré…).
- **Synchronisation WooCommerce** + **API produits** (`/api/products/*`) : opérationnelles **dès que des identifiants WooCommerce sont renseignés** (Paramètres → société → WooCommerce). Sans identifiants, elles renvoient proprement des résultats vides (l'app reste utilisable en local).

## À brancher pour un fonctionnement 100 % « comme en prod »
Ces éléments sont volontairement en mode local/sûr et s'activent par configuration :
- **E-mails** : `MAIL_MAILER=log` par défaut (les envois sont écrits dans `backoffice/storage/logs/laravel.log`, aucun envoi réel). Passer en SMTP via `backoffice/.env` ou l'onglet Système → Emails.
- **WooCommerce** : renseigner URL + clés API (société active) pour activer sync et recherche produits.

## Prochaine étape
La réplique est la base de la **refonte** (UI/UX et/ou architecture) — à définir ensemble.
