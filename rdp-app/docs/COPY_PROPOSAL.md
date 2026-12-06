# Nouveaux textes du site — proposition à valider

> Phase 2, 6 octobre 2026. Ces textes sont **déjà appliqués** sur la branche `phase-2-funnel`, pour que tu les voies en situation. Tout se modifie dans `messages/fr.json`, sans toucher au code. Indique-moi simplement les lignes à changer.

## Principes suivis

1. **Aucune promesse fausse avec plusieurs fournisseurs dans plusieurs pays** : « Hébergé en France », « vos données ne quittent pas le territoire » disparaissent au profit de « ville au choix ».
2. **Aucune promesse chiffrée non validée** (règle du §10 du cahier des charges) : « 15 minutes » devient « en quelques minutes ».
3. **Aucune caractéristique technique non garantie partout** : « NVMe », « matériel récent », « processeurs récents » sont retirés. « Stockage SSD » est conservé (vrai chez les trois fournisseurs).
4. **Promesses alignées sur le produit** : paiement unique sans abonnement, ressources affichées = minimum garanti, rappels avant l'échéance, remboursement automatique si la livraison échoue.
5. **Chiffres lus en base** quand ils peuvent changer : nombre de villes, durées proposées, jours de rappel et délai de grâce dans la FAQ.

## Avant → après

### En-tête, référencement, pied de page

| Élément | Avant | Après |
| --- | --- | --- |
| Titre de page | RdpFlex — Location de serveurs RDP hébergés en France | RDPFlex — Serveurs RDP Windows à la demande |
| Description (moteurs de recherche) | … hébergé en France … vos accès en 15 minutes … | Louez un serveur Windows accessible en Bureau à distance. Choisissez la configuration, la ville et la durée, payez en ligne et recevez vos accès en quelques minutes. Sans abonnement. |
| Accroche du pied de page | Serveurs RDP hébergés en France | Serveurs RDP Windows à la demande |
| Menu | Fonctionnalités · Comment ça marche · **Avantages** · Tarifs · FAQ · Support | Fonctionnalités · Comment ça marche · **Localisations** · Tarifs · FAQ · Support (+ « Se connecter ») |
| Pied de page | — | Liens vers les 4 pages légales |

### Hero

| Élément | Avant | Après |
| --- | --- | --- |
| Titre | Votre serveur RDP en 15 minutes | **Votre RDP Windows, prêt en quelques minutes** (même phrase que la future vidéo hero) |
| Sous-titre | Choisissez votre configuration, payez en ligne et recevez vos accès. Rien à installer. | Choisissez la configuration, la ville et la durée, payez en ligne : vos accès arrivent par e-mail. Rien à installer. |
| Réassurances | Hébergé en France · Sans installation · Sans engagement · Support réactif | Ville au choix · Sans abonnement · Accès administrateur · Paiement sécurisé |

### Bandeau « Ce qui est inclus avec chaque serveur »

Avant : Hébergement en France, Windows prêt à l'emploi, Mise en service en 15 minutes, Stockage SSD NVMe, Paiement par carte bancaire, Serveur actif 24h/24, Accès privé et personnel, Assistance par e-mail.

Après : Windows Server 2022 ou 2025 · Accès administrateur complet · Livraison en quelques minutes · Ville au choix · Stockage SSD · Paiement unique, sans abonnement · Rappels avant l'échéance · Guide de connexion pas à pas · Assistance par e-mail.

### Fonctionnalités (cartes animées)

| Carte | Avant | Après |
| --- | --- | --- |
| 2 | Des performances constantes — processeurs récents et stockage NVMe | **Au moins ce que vous avez choisi** — les ressources affichées sont un minimum garanti |
| 3 | Hébergé en France — vos données restent en France | **Une ville au choix** — parmi nos emplacements dans le monde, au plus près de vous ou de vos utilisateurs |
| 1 et 4 | inchangées sur le fond | légères retouches |

Points clés : Livraison « En quelques minutes » (au lieu de « 15 minutes après paiement ») · Système « Windows Server 2022 ou 2025 » (au lieu de « SSD NVMe sur chaque serveur ») · Assistance « Par e-mail, pour chaque serveur ».

### Comment ça marche (3 → 4 étapes, demandé par le cahier des charges)

Titre : « Trois étapes, quinze minutes » → **« Quatre étapes, quelques minutes »**.

1. Choisissez une offre prête à l'emploi ou composez votre configuration.
2. Sélectionnez la ville et la durée de location. *Le prix et la date de fin s'affichent en direct, avant tout paiement.*
3. Payez en ligne, par carte ou en USDC.
4. Recevez vos accès et connectez-vous.

### Avantages

Titre : « Qualité, performance, fiabilité » → **« Ce sur quoi vous pouvez compter »**. Les engagements invérifiables (« matériel de qualité », « machines jamais surchargées », « changez de configuration en cours de location ») sont remplacés par cinq engagements tenus par le produit : au moins ce qui est affiché · accès administrateur complet · un serveur rien qu'à vous · pas d'abonnement · prévenu avant la fin.

### Localisations (nouvelle section)

« Choisissez la ville de votre serveur » + nombre de villes et liste par région, lus en base. Badge « Dès 1 jour » sur les villes où les locations de moins de 30 jours sont possibles.

### Tarifs

« Choisissez la formule adaptée à votre usage, pour la durée qui vous convient » → « Choisissez une offre et une durée. Le prix exact dépend de la ville et s'affiche avant le paiement. » Sélecteur EUR/USD avec la mention « En USD, paiement par carte ou en USDC. En EUR, paiement par carte. » Bouton des offres : **« Choisir »** (cahier des charges).

### FAQ (8 → 11 questions)

Ajoutées, comme demandé par le cahier des charges : durées possibles, renouvellement, appareils compatibles, remboursement. Corrigées : délai (« quelques minutes »), localisation (plus de « France »), paiement (carte en EUR ou USD, USDC en USD). Les durées, les jours de rappel et le délai de grâce sont insérés automatiquement depuis les paramètres de l'admin.

## Points qui dépendent de tes décisions

| Texte | Dépend de | Valeur actuelle |
| --- | --- | --- |
| « par carte ou en USDC » (étape 3, FAQ, tarifs) | Question 1 : le paiement USDC exige une société américaine titulaire du compte Stripe | Affiché. À retirer si la crypto n'est pas disponible au lancement |
| « vos données sont conservées pendant 3 jours » (FAQ) | Question 3 : délai de grâce | 3 jours (valeur d'exemple, modifiable dans l'admin, la FAQ suit) |
| Remboursement après livraison (FAQ, politique de remboursement) | Ta politique commerciale | « non remboursable sauf cas prévus » — à confirmer |
| « Stockage SSD » | Plans réels retenus | Vrai pour les trois fournisseurs étudiés |
| Pages légales | Juriste + société titulaire | Modèles marqués « à faire valider par un juriste », avec les champs entre crochets à compléter |
