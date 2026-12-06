# Fonctionnalités et parcours

Source : cahier des charges v1.0 du 28/11/2026. Les identifiants (F1-01…) renvoient aux exigences du cahier des charges.
Les étapes d'écran sont une proposition de découpage pour le front Flutter, à valider.

**Légende**
- 📱 **App mobile** : à développer dans le front Flutter.
- 🌐 **Hors app** : autre interface (site web, back-office, portail partenaires, API) ; listé pour mémoire.
- 🔌 **Dépend du backend** : en phase « front d'abord », alimenté par des données fictives.

## Navigation générale proposée

Barre d'onglets : **Comparer** · **Prestataires** · **Suivis** (favoris + alertes) · **Plus** (compte, aide, transparence, paramètres).
L'app est utilisable sans compte (F1-07) ; le compte n'est demandé que pour les alertes, favoris, avis et reçus.

---

## F0 — Premier lancement et réglages 📱
*Pas un module du cahier des charges : regroupe F9-02 (profil), 2.6 (langues, devises) et F14-01 (mode économie).*

**Parcours**
1. Écran d'accueil : choix de la langue (FR / EN / PT), pré-sélectionnée selon le téléphone.
2. Choix du pays de résidence → la devise par défaut est déduite (ex. Bénin → XOF, France → EUR).
3. Choix facultatif des opérateurs utilisés (MTN MoMo, Moov Money…).
4. Option « Mode économie de données ».
5. Arrivée sur l'onglet **Comparer**. Tous ces choix restent modifiables dans **Plus › Paramètres**.

---

## F1 — Simulateur et comparateur 📱 🔌
Exigences : F1-01 à F1-10. Parcours du cahier des charges : P1, P2, P3.

### F1.a — Simuler un envoi (P1 : national entre deux réseaux)
1. Onglet **Comparer** : pays de départ et pays d'arrivée (pré-remplis avec le pays du profil).
2. Saisie du montant, en mode « j'envoie » ou « mon destinataire reçoit » (calcul inverse).
3. Type d'opération (OP1 à OP7), déduit autant que possible des pays choisis.
4. Mode d'envoi (portefeuille, carte, compte, espèces) et mode de réception (portefeuille, compte, espèces).
5. Facultatif : opérateur de l'expéditeur et du destinataire ; case « inclure les frais de retrait du destinataire » (F1-08).
6. Bouton **Comparer** → écran **Résultats**.

### F1.b — Lire les résultats
1. Liste des options classées par **coût total en %** croissant (= montant reçu le plus élevé à dépense égale).
2. Chaque carte affiche : prestataire, montant reçu, coût total (montant et %), délai, niveau de fiabilité (A à D), date de vérification, mention « affiliation » le cas échéant (F16-03).
3. Pour un envoi UEMOA : bandeau du compteur de gratuité du jour (F4).
4. Les options de niveau D sont signalées visuellement et ne peuvent pas apparaître comme « meilleure offre ».
5. Les promotions sont affichées à part du tarif standard, avec leurs conditions (F1-06).
6. Les options indisponibles ou hors plafond sont listées en bas, avec la raison (F1-05).
7. Les offres mises en avant (payantes) sont hors du classement et étiquetées.

### F1.c — Trier et filtrer (F1-03)
1. Bouton **Trier** : montant reçu (défaut), coût total, rapidité, note des utilisateurs.
2. Bouton **Filtrer** : mode de réception, type de prestataire, USSD disponible, délai.
3. La liste se met à jour ; un indicateur montre les filtres actifs.

### F1.d — Voir le détail d'un calcul (F1-04)
1. Toucher une carte de résultat → écran **Détail**.
2. Détail ligne par ligne : montant envoyé, palier appliqué, frais, taxes, taux de marché, taux appliqué, marge de change, frais de retrait, montant reçu.
3. Source et date de chaque élément ; niveau de fiabilité expliqué.
4. Actions : **Utiliser ce canal** (F6), **Signaler un tarif faux** (F7-05), **Voir le prestataire** (F2), **Partager**.

### F1.e — Envoi diaspora (P2)
1. France → Mali, 200 €, réception sur portefeuille mobile.
2. Résultats avec devis en direct, marge de change calculée, classement par montant reçu à dépense égale.
3. Ajout du corridor aux favoris et création d'une alerte de seuil (F5-02) — demande de connexion si l'utilisateur n'a pas de compte.
4. **Utiliser ce canal** → ouverture du site / de l'app du prestataire (lien d'affiliation signalé).

### F1.f — Transfert entre deux pays avec change (P3)
1. Bénin → Nigeria, 100 000 FCFA, réception sur portefeuille.
2. Chaque résultat montre le taux appliqué comparé au taux de marché et la source du taux de référence.

### F1.g — Retrouver une simulation (F1-09)
1. Sur l'onglet **Comparer**, liste des dernières simulations enregistrées sur l'appareil.
2. Un toucher relance la simulation avec les mêmes paramètres et des prix à jour.

### F1.h — Partager un résultat (F1-10)
1. Bouton **Partager** sur les résultats ou le détail.
2. Choix : WhatsApp, lien web, image.

**Critères d'acceptation** : écart < 1 % (ou < 50 FCFA) sur le jeu de cas de référence ; résultats en moins de 2 s en 3G ; aucun résultat sans date de vérification.

---

## F2 — Fiches prestataires 📱 🔌
Exigences : F2-01 à F2-05.

**Parcours**
1. Accès depuis l'onglet **Prestataires** (liste filtrable par pays et type) ou depuis un résultat.
2. Fiche : identité, statut réglementaire (agrément, régulateur), pays et corridors couverts.
3. Onglet **Tarifs** : grilles complètes par type d'opération (paliers, plafonds, taxes).
4. Onglet **Contacts** : codes USSD (copier / composer), liens vers l'app et le site, service client.
5. Onglet **Historique** : changements de tarifs datés.
6. Onglet **Avis** : note sur trois critères et avis vérifiés (F8).
7. Actions : **Suivre ce prestataire** (alerte F5-01), **Simuler avec ce prestataire**.

---

## F3 — Pages corridors et contenus 📱 🔌 (+ 🌐 pour les pages web)
Exigences : F3-01 à F3-04.

**Parcours dans l'app**
1. Depuis **Comparer** ou une recherche : page **Corridor** (ex. France → Bénin) avec simulateur intégré et meilleures options du moment.
2. Depuis **Plus › Guides et actualités** : guides pratiques, actualités tarifaires (changements de grilles, nouvelles règles), FAQ.
3. Toucher un article → lecture ; liens vers les prestataires ou corridors concernés.

**Hors app** 🌐 : une page web par corridor et par prestataire/pays, rendue côté serveur et indexable, en trois langues (F3-02, F3-04).

---

## F4 — Compteur de gratuité et règles réglementées 📱 🔌
Exigences : F4-01 à F4-04. Règle PI-SPI (annexe A) : envoi gratuit jusqu'à 8 000 FCFA cumulés par jour, par utilisateur et par opérateur ; 0 à 0,8 % au-delà ; réception gratuite.

**Parcours**
1. Lors d'une simulation UEMOA entre opérateurs, bandeau : « Il vous reste X FCFA d'envois gratuits aujourd'hui chez [opérateur] ».
2. L'utilisateur peut déclarer ses envois du jour (ou le compteur se base sur ses reçus partagés).
3. Toucher le bandeau → explication : seuil, taux appliqué par chaque opérateur au-delà, réception gratuite.
4. Le compteur repart à zéro chaque jour.
5. À partir du 1er juin 2027, les mêmes règles s'appliquent automatiquement aux transferts entre pays de l'UEMOA (F4-03) — sans mise à jour de l'app.

*F4-04 (module de règles paramétrable) relève du back-office* 🌐.

---

## F5 — Alertes et notifications 📱 🔌
Exigences : F5-01 à F5-05. Compte requis.

**Parcours**
1. Création d'une alerte depuis un résultat, une fiche prestataire ou un corridor favori :
   - changement de tarif d'un prestataire suivi (F5-01) ;
   - seuil : montant reçu ou taux de change cible sur un corridor (F5-02) ;
   - nouvelle meilleure offre sur un corridor favori (F5-03).
2. Onglet **Suivis** : liste des alertes et favoris ; activer, modifier, supprimer.
3. Réception d'une notification push ou d'un e-mail → toucher ouvre le résultat ou la fiche concernés.
4. Récapitulatif mensuel des économies estimées (F5-04).
5. **Plus › Notifications** : canaux (push, e-mail), fréquence (F5-05).

---

## F6 — Redirection vers le prestataire 📱
Exigences : F6-01 à F6-05.

**Parcours**
1. Bouton **Utiliser ce canal** sur un résultat ou un détail.
2. Écran de confirmation : rappel « Vérifiez le montant final affiché par le prestataire avant de valider » (F6-03) ; mention « lien d'affiliation » le cas échéant.
3. Selon le canal :
   - ouverture de l'app du prestataire (lien profond) ;
   - ouverture du site ;
   - ouverture du composeur avec le code USSD pré-rempli.
4. L'utilisateur valide lui-même chez le prestataire. L'app ne demande ni ne stocke aucun PIN, mot de passe, numéro de carte ou de compte (F6-04).
5. Le clic est mesuré (F6-05) 🔌.

---

## F7 — Contributions des utilisateurs 📱 🔌
Exigences : F7-01 à F7-07. Parcours du cahier des charges : P5.

### F7.a — Partager un reçu
1. Depuis **Plus › Partager un reçu**, ou via le menu « Partager » du téléphone (capture de SMS, d'app, photo d'un reçu papier).
2. Lecture du texte sur le téléphone (ML Kit) ; extraction : prestataire, type d'opération, montant, frais, taxes, date.
3. Masquage automatique des numéros, noms et références ; l'image n'est pas conservée.
4. L'utilisateur vérifie et corrige les champs extraits, puis envoie.
5. Message de confirmation ; points gagnés une fois le reçu validé (F7-06).
6. Si les frais diffèrent du tarif publié, un contrôle est déclenché côté back-office.

### F7.b — Signaler un tarif faux
1. Bouton **Signaler un tarif faux** sur chaque résultat.
2. Saisie d'un commentaire (et option : joindre un reçu).
3. Envoi → confirmation et délai de réponse (48 h).

### F7.c — Suivre ses contributions
1. **Plus › Mes contributions** : reçus et signalements envoyés, statut, points cumulés.
2. *La nature des récompenses reste à définir (annexe C, point 7).*

*Anti-fraude (F7-07) : traité côté serveur* 🔌.

---

## F8 — Avis et notes vérifiés 📱 🔌
Exigences : F8-01 à F8-03. Compte requis.

**Parcours**
1. Proposé après un reçu partagé et validé : « Notez votre expérience avec [prestataire] ».
2. Note sur trois critères (rapidité, fiabilité, service client) + commentaire.
3. Seuls les avis liés à un reçu comptent dans la note (F8-02).
4. Publication après modération ; la réponse du prestataire s'affiche sous l'avis (F8-03).
5. Lien vers la charte de modération.

---

## F9 — Compte utilisateur 📱 🔌
Exigences : F9-01 à F9-04. Inscription facultative.

**Parcours**
1. Déclenché quand une action le nécessite (favori, alerte, avis, reçu) ou depuis **Plus › Se connecter**.
2. Choix : numéro de téléphone + code à usage unique, e-mail, Google ou Apple.
3. Consentements explicites (conditions, confidentialité, notifications).
4. **Profil** : pays, langue, devise, opérateurs utilisés (F9-02).
5. **Mon espace** : corridors et prestataires favoris, historique des simulations, économies estimées (F9-03).
6. **Mes données** : gérer les consentements, exporter les données, supprimer le compte (F9-04).
7. Déconnexion.

---

## F10 — Comparateur marchands 📱 🔌
Exigences : F10-01 à F10-03. Parcours du cahier des charges : P4. Couvre l'opération OP8.

**Parcours**
1. Accès depuis **Comparer › Je suis commerçant** (ou un onglet dédié dans le comparateur).
2. Saisie : pays, volume mensuel, panier moyen, moyens de paiement souhaités (mobile money, carte, virement).
3. Résultats : coût mensuel estimé par solution (agrégateurs et offres marchand des opérateurs), délais de reversement, frais de retrait ou de versement, paliers de volume.
4. Détail par solution.
5. **Exporter en PDF** (F10-03).

---

## F11 — Portail partenaires 🌐
Exigences : F11-01 à F11-05. Interface web séparée, hors app mobile.

**Parcours (pour mémoire)**
1. Création d'un compte prestataire et vérification de l'entreprise et du mandataire.
2. Soumission d'une grille ou d'un changement à venir, avec date d'effet → validation par un analyste avant publication.
3. Statistiques : vues, clics, position moyenne, corridors les plus consultés.
4. Gestion des liens d'affiliation et des demandes de correction.
5. Aucune action possible sur l'ordre du classement.

---

## F12 — API de données 🌐
Exigences : F12-01 à F12-03. Hors app mobile.

**Parcours (pour mémoire)**
1. Le client API consulte la documentation publique et obtient une clé de test.
2. Il interroge les prestataires, grilles, simulations, l'historique des prix, les indicateurs par corridor.
3. Il choisit un plan d'abonnement et suit sa consommation dans un tableau de bord.

---

## F13 — Back-office 🌐
Exigences : F13-01 à F13-11. Hors app mobile. Parcours du cahier des charges : P6.

**Parcours (pour mémoire)**
1. **Mise à jour d'une grille (P6)** : un robot détecte un changement → un analyste saisit la grille en brouillon → le jeu de cas de référence est rejoué → un second analyste valide → publication immédiate → alertes aux abonnés et historique public.
2. **Traitement des signalements et reçus** : file triée par priorité (écart × trafic du corridor) → vérification → correction de la grille ou rejet.
3. **Référentiel** : pays, devises, prestataires, produits, corridors, modes d'envoi et de réception.
4. **Suivi des sources** : état des robots, changements détectés, devis en échec.
5. **Contenus** : guides, traductions, modération des avis.
6. **Administration** : partenaires, affiliation, clients API, utilisateurs, tickets, journal d'audit, double authentification.

---

## F14 — Mode léger et hors ligne 📱
Exigences : F14-01 à F14-03.

**Parcours**
1. **Plus › Paramètres › Mode économie de données** : pas d'images (logos remplacés par des initiales), requêtes compressées.
2. Sans connexion : bandeau « Hors ligne — prix vérifiés le … » ; les derniers tarifs consultés restent affichés et simulables.
3. Au retour de la connexion : rafraîchissement automatique et disparition du bandeau.

*F14-03 (version web légère sans installation) relève du site* 🌐.

---

## F15 — Assistance 📱
Exigences : F15-01, F15-02.

**Parcours**
1. **Plus › Aide** : centre d'aide multilingue et FAQ, avec recherche.
2. **Nous contacter** : formulaire ou WhatsApp Business ; réponse sous 48 h ouvrées.

---

## F16 — Transparence 📱
Exigences : F16-01 à F16-04.

**Parcours**
1. **Plus › Comment nous classons les offres** : méthodologie de calcul et de classement.
2. **Plus › Comment nous gagnons de l'argent**.
3. Sur chaque résultat concerné : mention de l'affiliation ; offres mises en avant étiquetées et séparées du classement.
4. Historique public des changements de tarifs, accessible depuis une fiche prestataire ou depuis **Plus**.
5. Lien depuis la mention « affiliation » d'un résultat vers la page F16-02.

---

## Récapitulatif pour le front Flutter

| Module | App mobile | Dépend du backend | Compte requis |
|---|---|---|---|
| F0 Premier lancement | ✅ | — | Non |
| F1 Simulateur et comparateur | ✅ | Prix, devis | Non |
| F2 Fiches prestataires | ✅ | Données | Non (sauf suivre) |
| F3 Corridors et contenus | ✅ (+ web) | Contenus | Non |
| F4 Compteur de gratuité | ✅ | Règles | Non |
| F5 Alertes | ✅ | Notifications | Oui |
| F6 Redirection | ✅ | Mesure des clics | Non |
| F7 Contributions | ✅ | Envoi, validation | Oui |
| F8 Avis | ✅ | Modération | Oui |
| F9 Compte | ✅ | Authentification | — |
| F10 Comparateur marchands | ✅ | Données | Non |
| F11 Portail partenaires | ❌ web | — | — |
| F12 API | ❌ | — | — |
| F13 Back-office | ❌ web | — | — |
| F14 Mode léger et hors ligne | ✅ | — | Non |
| F15 Assistance | ✅ | Formulaire | Non |
| F16 Transparence | ✅ | Contenus | Non |
