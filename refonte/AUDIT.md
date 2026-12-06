# Audit des fonctionnalités : Quotes Generator

Date : 31/10/2026. Le code, les 46 tests automatiques et 23 parcours dans un vrai navigateur ont servi de base, sur une copie de la base remplie de données fictives. Tes données réelles n'ont pas servi aux tests.

## Ce qui fonctionne

| Domaine | Vérifié |
| --- | --- |
| Connexion | Bon et mauvais mot de passe, déconnexion, blocage après 5 essais par minute |
| Accueil | Chiffres, graphiques, filtres, devis récents |
| Notifications | Liste sous la cloche, sur toutes les pages |
| Commandes et Devis | Séparation des listes, recherche, filtres, tri, suppression |
| Création de devis | Popup, client présélectionné, lignes, TVA, total, numérotation |
| Fiche devis | Aperçu et téléchargement PDF, langue, lien client, RIB, type de client |
| Espace client | Consultation, acceptation, refus, devis expiré |
| Clients | Création, fiche, modification, suppression sans perdre ses devis |
| Pilotage | Indicateurs, comparaison, graphiques, classements, filtres |
| Configuration | Société, Système, Paramètres, Utilisateurs, thème gris |
| Documentation | 14 chapitres, 24 captures annotées |
| Responsive | 20 pages à 360, 768 et 1280 px : aucun débordement, aucune erreur JavaScript |

## Bugs trouvés et corrigés

| Gravité | Problème | Correction |
| --- | --- | --- |
| Élevée | Après une suppression, le devis suivant pouvait reprendre un numéro déjà utilisé | Numéro calculé depuis le plus grand existant |
| Élevée | Un client pouvait refuser un devis déjà accepté, ou accepter un brouillon | Réponse possible une seule fois, sur un devis envoyé et valable |
| Élevée | Un e-mail en échec provoquait une page d'erreur | Message clair, et le devis garde son statut |
| Élevée | Le logo acceptait n'importe quel fichier, même un script | PNG, JPG ou WEBP uniquement, 5 Mo maximum |
| Élevée | Les utilisateurs rattachés à une société voyaient toutes les données, contrairement au texte affiché | Ils ne voient plus que leur société |
| Élevée | Aucune limite d'essais à la connexion | 5 essais par minute |
| Moyenne | Le serveur SMTP saisi sur une société n'était jamais utilisé | Il sert désormais aux envois de cette société |
| Moyenne | Les modèles d'e-mails d'acceptation étaient ignorés | Ils sont utilisés |
| Moyenne | Les devis ne passaient jamais en Expiré | Passage automatique à l'ouverture des listes, de l'accueil et de Pilotage |
| Moyenne | La société active pouvait être supprimée, ce qui cassait la création de devis | Suppression refusée |
| Moyenne | Paramètres enregistrait des valeurs invalides | Contrôle des champs |
| Moyenne | Un test WooCommerce en échec provoquait une page d'erreur | Message clair |
| Moyenne | La courbe sur 12 mois démarrait un mois trop tard les jours 31 | Période corrigée |
| Moyenne | « Ce mois-ci » se basait sur la date de création, et non d'acceptation | Même calcul que Pilotage |
| Faible | Un utilisateur ne pouvait pas être supprimé | Bouton ajouté, sans pouvoir supprimer son propre compte |
| Faible | Le choix des 8 modèles PDF et le bouton « Traiter les images » ne faisaient rien | Retirés |
| Faible | La synchronisation WooCommerce n'était accessible que depuis Clients | Ajoutée à Commandes |
| Faible | Après suppression d'un devis, retour sur la mauvaise liste | Retour sur la bonne liste |
| Faible | Pas de page d'erreur soignée, pas de détail TVA sur l'espace client, statut brut sur la fiche | Ajoutés |

### Corrigés après la relecture par les agents

| Gravité | Problème | Correction |
| --- | --- | --- |
| Élevée | Une resynchronisation ramenait un devis traité dans Commandes et renumérotait le devis | Une commande déjà traitée n'est plus touchée |
| Moyenne | Un client pro depuis sa fiche gardait 20 % de TVA | TVA à 0 % |
| Moyenne | Changer la langue imposait de la TVA à un client pro | TVA inchangée pour un pro |
| Moyenne | Un devis expiré renvoyé restait inutilisable par le client | Nouvelle période de validité |
| Faible | « Voir tout » sous Devis récents ouvrait Commandes | Ouvre Devis |
| Faible | Un profil sans mot de passe SMTP faisait échouer les envois | Il utilise la configuration générale |

Reste sans effet : le « Taux de TVA » et la « Validité (jours) » de Paramètres sur les devis manuels, dont le formulaire propose toujours 0, 19 ou 20 % et 30 jours.

## Non vérifié, à tester avec tes vrais accès

- Envoi réel d'un e-mail : contrôlé avec un envoi simulé, pour ne rien envoyer à de vraies adresses.
- WooCommerce réel : recherche de produits et synchronisation, faute de clés de test.
- Acceptation par le client dans un navigateur : contrôlée par test automatique seulement.

## Limites restantes, qui demandent ta décision

- **Droits :** tout utilisateur connecté accède à la Configuration, y compris à la zone sensible. Il n'existe pas de rôle Administrateur : le libellé est fixe.
- **Modification d'un devis :** impossible après création, il faut le supprimer et le recréer.
- **Mot de passe oublié :** pas de récupération par e-mail.
- **Expiration :** elle se déclenche à l'ouverture d'une page, pas à heure fixe.
- **Gains :** ils mélangent les montants HT et TTC, car c'est le total du devis. Ce n'est pas une marge.

## Anciens fichiers inutilisés

`resources/views/welcome.blade.php`, `resources/views/dashboard.blade.php` et `resources/views/auth/login.blade.php` ne servent plus. Leur suppression a été refusée par le contrôle de sécurité, ils restent en place sans effet.
