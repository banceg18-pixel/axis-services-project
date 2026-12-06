# Fournisseurs d'infrastructure

> Document interne. Les noms des fournisseurs ne doivent jamais apparaître côté client (pages, e-mails, factures) : un test automatisé le vérifie.

Les trois adaptateurs implémentent la même interface (`src/server/infra/types.ts`). Ils sont **écrits et testés contre une fausse API** (`src/server/infra/adapters.test.ts`), mais **n'ont encore jamais appelé les vraies API** : il faut des clés et ton feu vert, car chaque serveur créé est facturé.

| | Vultr | Contabo | OVHcloud (VPS) |
| --- | --- | --- | --- |
| Facturation | À l'heure (USD) | Au mois (EUR) | Au mois (EUR) |
| Utilisé pour | Locations de moins de 30 jours, et au-delà si moins cher | Locations de 30 jours ou plus | Rien d'automatique |
| Authentification | Clé API (Bearer) | OAuth2 : identifiant client + secret, utilisateur et mot de passe API, puis jeton | Clés d'application + clé consommateur, requêtes signées |
| Mot de passe Windows | Fourni par Vultr à la création (`default_password`), conservé chiffré | Celui de RDPFlex, imposé via un secret Contabo (`rootPassword`), utilisateur `administrator` | Pas d'API : envoyé par e-mail au titulaire du compte |
| Script de premier démarrage | `user_data` (base64) | `userData` | Non disponible |
| Disponibilité | `GET /regions/{id}/availability` | Pas d'API (un produit épuisé échoue à la création, le suivant prend le relais) | — |
| Suppression | `DELETE /instances/{id}` (facturation arrêtée) | Résiliation (`/cancel`), effective en fin de mois | Non-renouvellement + suppression à l'échéance (la résiliation immédiate exige une confirmation par e-mail) |
| Solde | `GET /account` (crédit prépayé) | Pas d'API | Pas de crédit prépayé |
| Catalogue | Plans et villes lus par l'API (disponibilité seulement, les coûts restent saisis à la main) | Pas d'API : catalogue saisi à la main | Saisi à la main |

## Pourquoi OVHcloud n'est pas automatique

La commande d'un VPS OVHcloud passe par un panier payé sur le compte, sans possibilité de fixer ni de lire le mot de passe administrateur Windows (OVHcloud l'envoie par e-mail au titulaire) ni de fournir un script de premier démarrage. Comme le prévoit le cahier des charges (§7), OVHcloud est donc **exclu de la livraison automatique** :

- ses plans ne sont jamais proposés à la vente en mode réel (une ville servie uniquement par OVHcloud disparaît du site) ;
- l'adaptateur sait suivre un serveur commandé à la main (état, adresse IP, redémarrage, arrêt, fin de contrat).

**Piste recommandée** : OVHcloud Public Cloud (API OpenStack, facturation à l'heure, images Windows avec cloudbase-init et mot de passe administrateur injectable). À valider avec toi avant de l'ajouter.

## Codes à saisir dans le catalogue

Le catalogue d'exemple (`prisma/seed.ts`, plans marqués « exemple ») utilise des codes plausibles mais à remplacer :

- **Vultr** : code du plan (`vc2-4c-8gb`…) et identifiant de région (`cdg` pour Paris, `fra`, `ams`…) tels que renvoyés par `GET /v2/plans` et `GET /v2/regions`. Le coût Windows est inclus dans le prix horaire affiché par Vultr pour les images Windows : à vérifier sur la facture du premier test.
- **Contabo** : le code du plan est l'**identifiant produit** (par exemple `V91`), la région un code Contabo (`EU`, `UK`, `US-east`…). Les codes `cloud-vps-10`… du catalogue d'exemple ne sont pas de vrais identifiants.
- **OVHcloud** : sans objet tant que la livraison n'est pas automatique.

## Premier test réel (après ton feu vert)

1. Créer un compte Vultr dédié, y déposer un petit crédit (10 à 20 $), générer une clé API limitée à l'adresse IP du serveur RDPFlex.
2. Renseigner `VULTR_API_KEY`, passer `PROVIDERS_MODE=live` **sur un environnement de test** (`APP_ENV=staging`), garder `PAYMENTS_MODE=mock`.
3. Saisir dans l'admin un plan Vultr réel pour une ville (par exemple Paris, `cdg`), avec son coût réel.
4. Commander 1 jour en simulation de paiement, suivre la fiche commande (onglet appels API).
5. Vérifier :
   - [ ] le serveur passe à « Prêt » en moins de 20 minutes ;
   - [ ] la connexion Bureau à distance fonctionne avec le mot de passe reçu par e-mail et le fichier `.rdp` ;
   - [ ] le nom de la machine est bien le nom du RDP ;
   - [ ] le port 25 sortant est bloqué (`Test-NetConnection smtp.gmail.com -Port 25` doit échouer) ;
   - [ ] le journal des appels ne contient ni mot de passe ni script ;
   - [ ] la suppression depuis l'admin arrête la facturation (vérifier dans la console Vultr).
6. Refaire l'opération avec Contabo (30 jours, coût d'un mois) en vérifiant surtout que le script de premier démarrage est exécuté sur les images Windows.

Le paiement réel (Stripe) et les fournisseurs réels s'activent indépendamment : on peut tester l'un sans l'autre.

## Questions ouvertes

- Réponses écrites des fournisseurs sur le droit de revendre des RDP (bloquant avant la mise en ligne, cahier des charges §13, question 8).
- Contabo : frais d'installation éventuels selon la région, licence Windows facturée à part (à confirmer sur la première facture).
