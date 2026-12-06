# Kassa — Spécification produit (MVP)

> Statut : **brouillon phase 1**, à valider. Les éléments marqués **[À VALIDER]** ne sont pas des décisions approuvées.

## 1. Résumé

Kassa permet à un commerçant de recevoir des paiements en **USDT TRC-20 sur TRON Mainnet**, directement sur une adresse TRON qu'il contrôle. Kassa crée les demandes de paiement, héberge la page de paiement, détecte et vérifie les transactions sur la blockchain, calcule une commission, facture périodiquement le commerçant et suit le règlement de ces factures.

Kassa **ne détient jamais** les fonds, ni les clés privées, ni les phrases de récupération.

## 2. Acteurs

| Acteur | Accès | Ce qu'il fait |
|---|---|---|
| Visiteur | Site public | Découvre l'offre, lit la documentation, s'inscrit |
| Commerçant (owner) | Dashboard | Configure son entreprise, ses adresses, crée des demandes, consulte paiements, commissions et factures, gère API et webhooks |
| Membre d'entreprise | Dashboard | Selon son rôle (admin / développeur / lecture) — architecture prévue, UI minimale au MVP |
| Client final (payeur) | Page `/pay/{ref}` | Voit montant, réseau, adresse, QR, statut ; paie depuis son portefeuille |
| Intégrateur | API REST v1 | Crée et lit des demandes de paiement, reçoit des webhooks |
| Administrateur Kassa | Console admin | Rôles : super-admin, opérations, finance, support, lecture seule |

## 3. Parcours utilisateurs

### P1 — Inscription et onboarding commerçant
1. Inscription (e-mail, mot de passe ≥ 12 caractères, acceptation des CGU).
2. Vérification de l'e-mail (lien signé, expiration).
3. Onboarding guidé (assistant `Stepper` de la référence) :
   1. Profil professionnel : nom commercial, site web.
   2. Informations de facturation (raison sociale, pays, adresse de facturation, e-mail de facturation).
   3. Adresse de réception TRON (saisie + validation de format Base58Check).
   4. Vérification de contrôle de l'adresse (voir `BLOCKCHAIN_DESIGN.md` §4).
   5. Notifications (e-mail : paiement confirmé, facture émise, échéance).
   6. Première demande de paiement (pré-remplie, en mode test).
   7. Lien vers le guide d'intégration API.
4. Activation de la 2FA proposée (obligatoire si l'admin l'impose).

L'adresse peut être enregistrée sans être vérifiée, mais **aucune demande de paiement en production** ne peut être créée sur une adresse non vérifiée **[À VALIDER : bloquant ou simple avertissement]**.

### P2 — Création d'une demande de paiement (dashboard)
Montant (USDT), référence commande, description, durée d'expiration, URL de retour → la demande est créée, un lien `/pay/{ref}` et un QR sont produits. Statut initial `pending`.

### P3 — Paiement par le client final
Le client ouvre `/pay/{ref}`, voit le **montant exact à envoyer** (voir mécanisme de montant unique), le réseau TRON, l'adresse, le QR, le compte à rebours. La page interroge le backend (polling) et affiche : `en attente` → `détecté` → `en confirmation` → `confirmé` ; ou les cas `montant insuffisant`, `montant excédentaire`, `expiré`, `vérification manuelle`.

### P4 — Intégration API
Le développeur crée une clé API (test ou live), appelle `POST /api/v1/payment-requests` avec `Idempotency-Key`, redirige son client vers `hosted_url`, reçoit les webhooks signés `payment.*`, vérifie la signature et met à jour sa commande.

### P5 — Commissions et facturation
Chaque paiement `confirmed` génère **une** écriture de commission (registre). À chaque fin de période, une facture regroupe les écritures non facturées. Le commerçant voit le détail, les instructions de règlement (adresse Kassa configurée par l'admin), et soumet le hash de sa transaction de règlement. Le backend vérifie on-chain ; la facture passe à `partially_paid` ou `paid`. Relances avant/après échéance ; suspension configurable.

### P6 — Administration
Supervision (comptes, volumes, commissions calculées / facturées / encaissées / impayées, santé blockchain), gestion des commerçants (suspension/réactivation motivée), file de rapprochement manuel, configuration des taux et cycles, export comptable. Chaque action sensible exige un **motif** et produit une entrée d'audit.

## 4. Périmètre fonctionnel MVP

### Inclus
- Site public : Accueil, Fonctionnalités, Solutions, Documentation développeur, Tarification, Sécurité, FAQ, Contact, CGU, Confidentialité, Politique de paiements/remboursements (documents juridiques marqués « version à valider »).
- Auth : inscription, connexion, déconnexion, vérification e-mail, réinitialisation, sessions, rate limiting, 2FA TOTP + codes de secours.
- Entreprise (une par compte au MVP, modèle multi-membres prêt).
- Portefeuilles : ajout, nom, validation format, principale, historique, vérification de contrôle.
- Demandes de paiement : création, liste, détail, annulation, export CSV.
- Pages hébergées responsive.
- Détection / vérification blockchain (polling fournisseur + webhook fournisseur optionnel), réconciliation, file manuelle.
- Registre de commissions, factures périodiques, règlements USDT vérifiés on-chain, relances, suspension.
- Clés API (test/live, hachées, scopes, rotation, révocation), idempotence, rate limiting.
- Webhooks sortants signés HMAC, retries exponentiels, journal, désactivation automatique.
- Notifications in-app + e-mail.
- Console d'administration avec RBAC.
- Journal d'audit.
- Mode test (simulateur de transactions clairement marqué) et mode live.

### Exclus du MVP (architecture prévue)
- KYC/KYB, restrictions géographiques, antifraude avancée.
- Plugins CMS (WooCommerce, PrestaShop, Shopify) visibles dans la référence → **reportés** ; l'écran Intégrations présentera l'API et les webhooks.
- Conversion fiat / affichage EUR (USDT ≈ USD, pas de source de taux au MVP) **[À VALIDER]**.
- Autres réseaux (Ethereum, BSC…) et autres tokens.
- Remboursements on-chain initiés par Kassa (impossible sans garde — le commerçant rembourse lui-même ; Kassa ne fait qu'enregistrer).
- Adresses uniques par paiement via xPub (voir `DECISIONS.md` D-004).

## 5. Statuts de paiement (demande de paiement)

| Statut | Signification |
|---|---|
| `created` | Demande enregistrée, pas encore exposée (brouillon API ; transition immédiate vers `pending` dans le flux normal) |
| `pending` | En attente d'un transfert |
| `detected` | Transfert correspondant observé, pas encore dans un bloc solidifié |
| `confirming` | Inclus dans un bloc, en attente du critère de finalité |
| `confirmed` | Finalité atteinte, montant ≥ attendu (dans la tolérance) |
| `underpaid` | Finalité atteinte, montant < attendu (au-delà de la tolérance) — peut recevoir un complément jusqu'à expiration de la fenêtre de grâce |
| `overpaid` | Finalité atteinte, montant > attendu (au-delà de la tolérance) |
| `expired` | Délai écoulé sans transfert attribué |
| `failed` | Transaction attribuée mais revert / échouée on-chain |
| `cancelled` | Annulée par le commerçant avant tout transfert |
| `review_required` | Attribution ambiguë, transfert tardif ou anomalie : intervention humaine requise |

Transitions autorisées : voir `BLOCKCHAIN_DESIGN.md` §7 (machine d'états). Toute transition est historisée (`payment_status_histories`).

## 6. Exigences non fonctionnelles

- Exactitude financière : montants en **unités entières** (6 décimales USDT), jamais de flottants.
- Le backend est l'unique source de vérité des statuts et montants.
- Responsive desktop / tablette / mobile ; tableaux transformés en listes de cartes < 768 px.
- Accessibilité : focus visible (token `focus-ring`), contrastes ≥ 4.5:1, navigation clavier, labels visibles.
- i18n : interface en français (vouvoiement), structure prête pour l'anglais.
- Observabilité : logs structurés JSON, endpoint `/health`, état du fournisseur blockchain visible dans l'admin.

## 7. Contenus interdits (rappel)
Pas de chiffres commerciaux, logos clients, témoignages, certifications inventés. Pas de « conforme » sans validation juridique. Pas de présentation de l'absence de KYC comme une autorisation.
