# Prompt Claude Code — RDPFlex

6 oct. 2026 · @Chris

Ce document est le prompt complet à donner à Claude Code. Exporte-le en Markdown, place-le dans le dépôt sous `docs/RDPFLEX_SPEC.md`, puis lance Claude Code avec : « Lis docs/RDPFLEX_SPEC.md en entier et suis la section Mission et méthode de travail. »

---

## 1. Mission et méthode de travail

Tu es le développeur principal de RDPFlex. Ta mission : transformer le site vitrine existant en plateforme complète de vente de RDP Windows à la demande — parcours de commande, paiement, création automatique des serveurs, emails, espace client et back-office — et remplacer les visuels statiques par des vidéos motion design.

Règles de travail, à respecter du début à la fin :

1. Lis tout ce document, puis explore le dépôt : structure, stack, dépendances, composants, styles, déploiement actuel. Rends-moi un état des lieux écrit avant toute modification.
2. Travaille par phases (voir « Plan de livraison »). À la fin de chaque phase, donne un résumé de ce qui est fait, comment le tester et ce qui reste, puis attends ma validation.
3. Ne casse jamais le site existant : chaque phase doit laisser le site déployable.
4. Code, fichiers, variables et tables en anglais. Textes visibles par le client en français, dans une structure prête pour l'anglais.
5. TypeScript strict. Tests automatisés obligatoires sur la logique critique : calcul des prix, sélection du fournisseur, webhooks de paiement, machine à états des commandes, expirations.
6. Aucun secret dans le code : tout passe par des variables d'environnement, avec un fichier `.env.example` commenté.
7. Tout ce qui coûte de l'argent réel doit d'abord fonctionner en simulation : un fournisseur factice `MockProvider` pour les serveurs, le mode test de Stripe pour les paiements. Le passage en réel se fait par configuration, jamais par modification du code.
8. Quand une information manque ou qu'un choix a un effet durable (stack, schéma de données, prestataire), pose-moi la question au lieu de deviner. Les questions déjà identifiées sont dans la dernière section.
9. Le client ne voit jamais le nom des fournisseurs d'infrastructure (Vultr, Contabo, OVHcloud) : ni dans l'interface, ni dans les emails, ni dans les factures, ni dans les vidéos.

## 2. Le projet de bout en bout

RDPFlex (rdpflex.com) vend des serveurs Windows accessibles à distance (RDP), loués pour une durée choisie par le client. RDPFlex ne possède pas de serveurs : il les commande automatiquement chez des fournisseurs cloud, au moment où le client paie.

Le principe en une phrase : le client choisit, paie, et la plateforme crée son serveur chez le bon fournisseur, puis lui envoie ses accès par email en quelques minutes.

**Le modèle économique.**

- Le client paie RDPFlex. RDPFlex paie le fournisseur via un compte prépayé ou une carte enregistrée chez lui. La différence est la marge.
- Aucun serveur n'est créé avant la confirmation du paiement.
- Chaque RDP a une date d'expiration. S'il n'est pas renouvelé, il est suspendu puis supprimé chez le fournisseur, pour ne jamais payer un serveur abandonné.

**Les fournisseurs d'infrastructure (invisibles pour le client) :**

| Fournisseur | Facturation | Usage dans RDPFlex |
| --- | --- | --- |
| Vultr | À l'heure | Locations courtes (moins de 30 jours) et villes que les autres ne couvrent pas. Licence Windows chère. |
| Contabo | Au mois | Locations de 30 jours et plus au coût le plus bas. 9 régions. |
| OVHcloud | Au mois, prix bas avec engagement 12 mois | Europe ; stock prépayé possible plus tard pour les configurations les plus vendues. Pas de Windows dans les Local Zones. |

**Les cinq briques à construire :**

1. Le site public (existant, à améliorer) avec les offres et le configurateur.
2. Le tunnel de commande et le paiement Stripe.
3. Le moteur de provisioning qui crée, surveille, prolonge et supprime les serveurs.
4. L'espace client et les emails automatiques.
5. Le back-office administrateur.

## 3. Le site existant : état des lieux et améliorations

Le site vitrine principal existe déjà. On l'améliore sans changer sa direction artistique : mêmes couleurs, typographies, style de composants, ton des textes.

Avant de toucher au front, documente dans `docs/DESIGN_SYSTEM.md` :

- la stack du front (framework, CSS, bibliothèques d'animation) ;
- la palette exacte (couleurs, dégradés, modes clair/sombre s'ils existent) ;
- les typographies, tailles et graisses ;
- les composants réutilisables (boutons, cartes, badges, champs) et leurs variantes ;
- les espacements, rayons, ombres et animations existants ;
- les sections de la page et l'emplacement des images ou captures actuelles.

Tout nouvel écran (configurateur, tunnel, espace client, admin) réutilise ces éléments. Si un composant manque, crée-le dans le même style et ajoute-le au document.

Améliorations attendues sur le site public :

1. Une section claire des trois offres avec un bouton « Choisir » sur chacune, et un accès visible à « Configurer mon RDP ».
2. Une section « Comment ça marche » en quatre étapes : choisir, configurer, payer, se connecter.
3. Une section des localisations disponibles, alimentée par la base de données (pas en dur), qui affiche la ville réelle de chaque serveur.
4. Une FAQ : délai de livraison, durées possibles, renouvellement, moyens de paiement, systèmes compatibles, remboursement.
5. Les pages légales : conditions générales de vente, politique d'utilisation acceptable (usages interdits), confidentialité, remboursement.
6. Les images et captures remplacées par les vidéos motion design de la section 10.
7. Performance et accessibilité : score Lighthouse visé ≥ 90 en performance et accessibilité sur mobile, contraste suffisant, navigation au clavier, `prefers-reduced-motion` respecté.

## 4. Parcours client complet

Le client entre dans le tunnel par l'une de deux portes, puis suit le même formulaire progressif jusqu'au paiement.

- **Porte A — une offre** : il clique « Choisir » sur Basique, Recommandé ou Premium. La configuration est préremplie ; il ne choisit plus que la ville et la durée.
- **Porte B — configuration libre** : il clique « Configurer mon RDP » et choisit lui-même processeurs, mémoire, stockage et version de Windows.

Le formulaire progressif (stepper), avec un récapitulatif de prix toujours visible (panneau latéral sur ordinateur, barre fixe en bas sur mobile) :

1. **Configuration** — offre préremplie (porte A) ou choix libre (porte B). Seules les combinaisons réellement disponibles sont proposées.
2. **Localisation** — liste des villes compatibles avec la configuration, avec drapeau et nom de ville réel.
3. **Durée** — les durées proposées (section 5). Le prix et la date d'expiration se mettent à jour en direct.
4. **Compte** — création de compte (email, nom, mot de passe) ou connexion si l'email existe déjà ; pays de facturation ; nom personnalisé du RDP (facultatif) ; acceptation des CGV et de la politique d'utilisation.
5. **Récapitulatif** — configuration, ville, durée, date d'expiration, prix total, délai de livraison indicatif. La plateforme revérifie ici la disponibilité chez les fournisseurs et fige un devis valable 30 minutes.
6. **Paiement** — redirection vers Stripe, choix carte ou cryptomonnaie (section 6).
7. **Suivi de livraison** — page qui affiche l'avancement réel : paiement confirmé, création du serveur, configuration de Windows, vérification de la connexion, RDP prêt. Mise à jour automatique (polling ou SSE), sans rechargement.

Règles du tunnel :

- La progression est sauvegardée : un rechargement ou un retour arrière ne fait rien perdre.
- Le prix est toujours recalculé côté serveur ; le prix affiché dans le navigateur n'est jamais pris pour argent comptant.
- Si la livraison échoue sur tous les fournisseurs, le client voit un message clair, il est remboursé automatiquement et reçoit un email.
- Dès que le RDP est prêt, le client reçoit ses accès par email (section 8) et les retrouve dans son espace client.

**Renouvellement** : depuis l'espace client, bouton « Renouveler » → choix d'une durée → paiement → la date d'expiration du même serveur est prolongée, sans nouvelle installation.

## 5. Offres, configurateur, durées et prix

Tout ce qui suit est paramétrable depuis le back-office : noms, caractéristiques, prix, durées, villes. Rien n'est codé en dur dans le front.

**Les trois offres (valeurs de départ, à confirmer par Chris) :**

| Offre | vCPU | RAM | Stockage minimum | Plans fournisseurs correspondants (interne) |
| --- | --- | --- | --- | --- |
| Basique | 4 | 8 Go | 75 Go | Contabo Cloud VPS 4 · OVHcloud VPS-2 · Vultr 4 vCPU / 8 Go |
| Recommandé (mise en avant) | 6 | 12 Go | 100 Go | Contabo Cloud VPS 6 · OVHcloud VPS-3 · Vultr 6 vCPU / 16 Go |
| Premium | 8 | 24 Go | 200 Go | Contabo Cloud VPS 8 · OVHcloud VPS-4 · Vultr 8 vCPU / 32 Go |

**Règle de correspondance** : un plan fournisseur est compatible si chacune de ses ressources est supérieure ou égale à celle demandée. Le client reçoit au minimum ce qui est affiché.

**Configurateur libre.** Le catalogue est construit à partir des plans fournisseurs actifs en base. Le configurateur propose des paliers réels, en cascade : processeurs, puis mémoire compatible, puis stockage, puis version de Windows (Windows Server 2022 ou 2025). Une combinaison sans plan correspondant n'est jamais proposée. Le récapitulatif affiche les caractéristiques exactes qui seront livrées.

**Durées** (valeurs de départ) : 1 jour, 7 jours, 30 jours, 90 jours. Chaque durée est activable ou non par l'admin, avec une remise possible sur les longues durées. Les durées de moins de 30 jours ne sont proposées que dans les villes où un fournisseur facturé à l'heure (Vultr) est disponible.

**Calcul du prix de vente**, dans un module isolé et testé (`pricing`) :

1. Coût fournisseur pour la durée = prix du plan + licence Windows + frais de localisation, ramené à la durée (au prorata horaire pour Vultr, par mois entamé pour Contabo et OVHcloud).
2. Conversion dans la devise d'affichage (EUR par défaut) avec un taux de change stocké en base et modifiable par l'admin.
3. Prix de vente = le plus élevé entre « coût × coefficient » et « coût + marge minimale », plus une provision pour frais de paiement, arrondi à ,99.
4. L'admin peut forcer un prix fixe par offre, ville et durée ; le prix forcé l'emporte.
5. Le back-office affiche pour chaque prix la marge brute estimée et alerte si elle passe sous un seuil configurable.

## 6. Paiement : Stripe, par carte ou en cryptomonnaie

Le paiement passe par Stripe Checkout (page hébergée par Stripe), en mode paiement unique : chaque commande et chaque renouvellement est un paiement distinct, pas un abonnement. Le client choisit sur la page Stripe entre carte bancaire et cryptomonnaie.

**Contraintes Stripe vérifiées**, qui conditionnent l'intégration :

- Stripe n'ouvre pas de compte marchand aux entreprises immatriculées au Bénin. Le compte Stripe de RDPFlex sera rattaché à une société d'un pays supporté (par exemple une LLC américaine via Stripe Atlas) : à confirmer par Chris avant la mise en production.
- Le paiement crypto de Stripe accepte uniquement des stablecoins (USDC notamment), pas le bitcoin. Il est réservé aux entreprises établies aux États-Unis (tous les États sauf New York), sur demande validée par Stripe.
- Pour que l'option crypto apparaisse, la session Checkout doit être en USD. Le client paie via crypto.stripe.com avec son portefeuille ; RDPFlex reçoit des USD sur son solde Stripe.

Ce que tu dois implémenter :

1. Un sélecteur de devise sur le site : EUR (carte uniquement) ou USD (carte et crypto). Les prix sont stockés dans les deux devises. À l'étape paiement, indique clairement que la crypto nécessite l'USD.
2. Les moyens de paiement en mode dynamique (activés depuis le tableau de bord Stripe), sans lister `payment_method_types` en dur.
3. Une Checkout Session créée côté serveur à partir du devis figé (section 4), avec en métadonnées l'identifiant de commande. Jamais de montant venant du navigateur.
4. Un endpoint webhook signé et idempotent (un même événement traité deux fois ne crée jamais deux serveurs). Événements à gérer : `checkout.session.completed` (vérifier `payment_status = paid`), `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `charge.dispute.created`.
5. Le provisioning ne démarre que sur un paiement confirmé par webhook, jamais sur la simple redirection de succès du navigateur.
6. Les remboursements automatiques en cas d'échec de livraison, via l'API Stripe, tracés dans l'historique de la commande.
7. Une interface `PaymentProvider` qui isole Stripe, pour pouvoir ajouter plus tard un second prestataire (crypto hors stablecoins, ou Mobile Money) sans toucher au reste.
8. Radar et 3D Secure activés ; un litige ouvert suspend automatiquement le RDP concerné et alerte l'admin.

**Tests** : mode test de Stripe et Stripe CLI pour rejouer les webhooks ; pour la crypto, testnet Polygon Amoy avec de l'USDC de test, comme décrit dans la documentation Stripe.

## 7. Moteur de provisioning

Le moteur transforme une commande payée en RDP fonctionnel, puis gère sa vie jusqu'à la suppression. Il tourne en tâches de fond, jamais dans la requête HTTP du client.

**Adaptateurs fournisseurs.** Une interface commune `InfraProvider`, implémentée par `MockProvider`, `VultrProvider`, `ContaboProvider` et `OvhProvider`, avec au minimum : lister régions et plans, vérifier la disponibilité d'un plan dans une région, créer un serveur Windows, lire son état et son IP, définir ou récupérer le mot de passe administrateur, éteindre, supprimer ou résilier, et lire le solde du compte si l'API le permet. Ordre d'implémentation conseillé : Mock, puis Vultr (facturé à l'heure, donc tests peu coûteux), puis Contabo, puis OVHcloud.

Point à vérifier fournisseur par fournisseur dans la documentation de son API : comment obtenir ou imposer le mot de passe administrateur Windows. Si un fournisseur ne le permet pas, impose-le au premier démarrage par script (cloud-init ou cloudbase-init) ou exclus ce fournisseur de l'automatique et signale-le-moi.

**Sélection du fournisseur**, dans un module pur et testé :

1. Garder les plans compatibles (chaque ressource ≥ demande) présents dans la ville choisie.
2. Durée de moins de 30 jours : fournisseurs facturés à l'heure uniquement. 30 jours ou plus : fournisseurs au mois en priorité.
3. Écarter ceux dont l'API indique une indisponibilité.
4. Trier par coût total pour la durée, puis par délai de livraison moyen observé.
5. En cas d'échec : fournisseur suivant dans la même ville, puis dans le même pays. Jamais de bascule vers un autre pays sans accord explicite du client. Si plus rien : remboursement automatique et alerte admin.

**Configuration après création** (script de premier démarrage) : mot de passe administrateur fort et unique, Bureau à distance activé, port 3389 ouvert dans le pare-feu Windows, port 25 sortant bloqué (anti-spam), nom de machine = nom du RDP. Puis vérification que le port RDP répond avant de déclarer le serveur prêt.

**États d'une commande** (machine à états explicite, chaque transition horodatée et journalisée) :

| État | Signification |
| --- | --- |
| `draft` | Formulaire en cours |
| `quoted` | Devis figé, valable 30 minutes |
| `awaiting_payment` | Session Stripe créée |
| `paid` | Paiement confirmé par webhook |
| `provisioning` | Création en cours chez un fournisseur |
| `configuring` | Serveur créé, script de configuration en cours |
| `verifying` | Test de connexion RDP |
| `active` | Livré, accès envoyés |
| `suspended` | Expiré, impayé ou litige : accès coupé, données conservées |
| `deleted` | Supprimé ou résilié chez le fournisseur |
| `failed` | Échec sur tous les fournisseurs |
| `refunded` | Remboursé |

**Tâches de fond** (file d'attente persistante avec reprises automatiques) : provisionner une commande, suivre l'état d'un serveur jusqu'à ce qu'il soit prêt, vérifier le RDP, envoyer les accès, envoyer les rappels J-7 / J-3 / J-1, suspendre à l'échéance, supprimer à la fin du délai de grâce, synchroniser le catalogue des fournisseurs, surveiller les soldes. Les délais maximaux, le délai de grâce et le nombre de tentatives sont paramétrables.

**Journal.** Chaque appel à une API fournisseur est enregistré (requête et réponse, secrets masqués) et visible dans la fiche de commande côté admin. Le coût fournisseur réel de chaque serveur est enregistré pour calculer la marge.

## 8. Emails automatiques, guide de connexion et espace client

**Envoi des emails.** Les emails automatiques partent d'un service d'emails transactionnels (proposition : Resend, à confirmer avec moi), depuis un sous-domaine dédié comme `notify.rdpflex.com` configuré en SPF, DKIM et DMARC. Jamais depuis les boîtes professionnelles. Gabarits en React Email (ou équivalent), aux couleurs du site, avec une version texte.

| Email | Déclencheur |
| --- | --- |
| Commande reçue, livraison en cours | Paiement confirmé |
| Votre RDP est prêt (accès + guide) | Passage à l'état `active` |
| Rappel d'expiration | J-7, J-3 et J-1 |
| RDP suspendu, renouvelez avant la suppression | Échéance atteinte |
| RDP supprimé | Fin du délai de grâce |
| Renouvellement confirmé, nouvelle date | Paiement de renouvellement |
| Échec de livraison et remboursement | État `failed` puis `refunded` |
| Vérification d'email, mot de passe oublié | Compte |

L'email « Votre RDP est prêt » contient : ville du serveur, adresse IP et port, identifiant, mot de passe, version de Windows, date d'expiration, un fichier `.rdp` en pièce jointe (adresse et identifiant préremplis, sans mot de passe), un guide de connexion court et un lien vers le guide complet. Il recommande de changer le mot de passe à la première connexion. Prévois un réglage admin pour remplacer plus tard le mot de passe par un lien sécurisé vers l'espace client.

**Le guide de connexion** (page publique `/guide` + version courte dans l'email), illustré par une vidéo motion design :

- Windows : ouvrir « Connexion Bureau à distance » (mstsc) ou double-cliquer le fichier `.rdp`, saisir l'adresse et les identifiants.
- macOS, iPhone, iPad, Android : installer l'application gratuite Windows App de Microsoft, ajouter un PC avec l'adresse IP.
- Linux : utiliser Remmina avec le protocole RDP.
- Puis : changer le mot de passe, lancer Windows Update, rappel des usages interdits, contact du support.

**L'espace client.**

1. Tableau de bord : liste des RDP avec statut (badge couleur), ville, configuration et compte à rebours avant expiration.
2. Fiche RDP : numéro, ville, statut, IP, identifiant, mot de passe masqué (affichage après nouvelle saisie du mot de passe du compte), version de Windows, dates de création et d'expiration. Actions : copier l'IP, copier les identifiants, télécharger le `.rdp`, voir le guide, redémarrer le serveur, renouveler.
3. Commandes et reçus : historique des paiements avec reçus téléchargeables.
4. Compte : informations, changement de mot de passe, double authentification (phase ultérieure).
5. Support : formulaire de contact lié à un RDP précis.

## 9. Back-office administrateur

Le back-office permet de suivre chaque RDP de bout en bout, de la visite au paiement jusqu'à la suppression, et d'agir sans passer par les consoles des fournisseurs. Accès réservé au rôle admin, sous `/admin`, avec double authentification obligatoire. Prévois un rôle support aux droits limités pour plus tard.

| Écran | Contenu | Actions |
| --- | --- | --- |
| Tableau de bord | RDP actifs, commandes du jour et du mois, chiffre d'affaires, marge brute, échecs de livraison, expirations des 7 prochains jours, soldes fournisseurs, alertes | Accès direct aux éléments en alerte |
| Commandes | Liste filtrable par statut, fournisseur, ville, période, client, devise, moyen de paiement | Export CSV |
| Fiche commande | Chronologie complète horodatée : devis, paiement, choix du fournisseur, appels API, configuration, test, emails, rappels, renouvellements, suspension, suppression. Prix payé, coût fournisseur, marge | Renvoyer les accès, rembourser |
| RDP | Liste des serveurs avec statut, client, ville, fournisseur, configuration, expiration | Prolonger (geste commercial), suspendre, réactiver, redémarrer, supprimer |
| Clients | Fiche client : commandes, RDP, total dépensé, litiges, notes internes | Bloquer un client |
| Catalogue | Offres, plans fournisseurs, villes, durées, prix EUR et USD, taux de change, coefficients, seuil de marge | Activer ou désactiver une ville, une durée, une offre |
| Fournisseurs | État des API, soldes, délai moyen de livraison, taux d'échec | Désactiver un fournisseur en un clic |
| Abus | Signalements reçus, RDP concernés | Suspension immédiate |
| Journal d'audit | Qui a fait quoi, quand, sur quel objet | Lecture seule |
| Paramètres | Délai de grâce, rappels, délais maximaux, modèles d'emails, mode maintenance | — |

Règles : toute action sensible (remboursement, suppression, blocage) demande une confirmation et un motif, enregistrés dans le journal d'audit. Les alertes importantes (échec de livraison, solde fournisseur bas, litige, signalement d'abus) sont aussi envoyées par email à l'admin.

## 10. Vidéos motion design à la place des photos et captures

Partout où le site affiche aujourd'hui une photo ou une capture d'écran, on la remplace par une courte vidéo motion design qui montre le fonctionnement de RDPFlex. Les vidéos reprennent exactement la direction artistique du site (couleurs, typographies, formes, rythme).

**Outil : Remotion** (vidéos écrites en React, rendues en fichiers vidéo). Les compositions lisent les design tokens du site et des textes passés en paramètres, ce qui permet de refaire une version anglaise ou de changer un prix sans tout redessiner.

| Option | Atout | Limite |
| --- | --- | --- |
| Remotion (retenu) | Vraies vidéos MP4/WebM, réutilisables sur les réseaux sociaux ; même code et mêmes tokens que le site | Gratuit pour une entreprise de 3 personnes au plus ; au-delà, licence payante (conditions Remotion). Fichiers plus lourds qu'une animation CSS |
| Animations dans la page (Framer Motion, GSAP, SVG) | Très léger, net à toutes les tailles, s'adapte au thème | Pas exportable en vidéo pour les réseaux ; alourdit le JavaScript de la page |

**Les vidéos à produire** (durée cible, en boucle, sans son) :

1. **Hero** — « Votre RDP Windows, prêt en quelques minutes » (15 à 20 s) : une carte du monde, une ville choisie, une carte de configuration, le paiement, l'email « RDP prêt », puis une fenêtre Bureau à distance qui s'ouvre sur un bureau Windows.
2. **Comment ça marche** (20 à 25 s) : les quatre étapes choisir, configurer, payer, se connecter, synchronisées avec la section du site.
3. **Configurateur** (10 à 15 s) : des curseurs processeurs, mémoire et stockage bougent, le prix se met à jour.
4. **Localisations** (10 à 15 s) : les villes disponibles s'allument sur une carte ; la liste vient du catalogue en base au moment du rendu.
5. **Guide de connexion** (15 à 20 s par variante) : Windows avec Connexion Bureau à distance, macOS et mobile avec Windows App : copier l'IP, coller, se connecter.
6. **Espace client et renouvellement** (15 s) : tableau de bord, compte à rebours, rappel par email, bouton renouveler.
7. **En coulisses : comment RDPFlex fonctionne** (20 à 30 s) : la commande arrive, le système choisit l'infrastructure, crée et vérifie le serveur, l'équipe surveille et répond au support. Textes modifiables, sans promesse chiffrée non validée par Chris.

**Règles de production :**

- Projet Remotion dans le dépôt (par exemple `apps/videos`), une composition par vidéo, et un script `render:all`.
- Rendu en WebM (VP9) et MP4 (H.264), 1920×1080 et une version verticale 1080×1920 pour les réseaux, plus une image d'affiche (poster).
- Intégration : `autoplay muted loop playsinline`, chargement différé quand la vidéo entre à l'écran, poster affiché d'abord ; avec `prefers-reduced-motion`, le poster seul.
- Poids visé : moins de 2 Mo par vidéo du site ; signale-moi si une vidéo dépasse.
- Aucun nom ni logo de fournisseur d'infrastructure, aucun logo de marque tierce : icônes génériques uniquement. Aucune vraie personne : style illustration ou interface.

## 11. Architecture technique, données et hébergement

**Stack.** Adapte-toi au front existant. Si le site est déjà en Next.js, garde-le. S'il est en HTML statique ou en React sans framework serveur, propose-moi dans l'état des lieux soit une migration vers Next.js à l'identique visuellement, soit un back-end séparé, avec les limites de chaque option, et attends mon choix. Stack par défaut si rien ne s'y oppose :

| Brique | Choix par défaut | Raison |
| --- | --- | --- |
| Application web | Next.js (App Router) + TypeScript | Front, API et espace client dans un seul projet |
| Base de données | PostgreSQL managé (DigitalOcean) + Prisma | Sauvegardes et mises à jour gérées |
| File d'attente et tâches planifiées | pg-boss (sur PostgreSQL) | Pas besoin de Redis au lancement |
| Authentification | Auth.js ou Better Auth | Comptes email/mot de passe, 2FA pour l'admin |
| Validation | Zod, côté serveur systématiquement | — |
| Paiement | Stripe (Checkout + webhooks) | Section 6 |
| Emails | Resend + React Email (à confirmer) | Section 8 |
| Vidéos | Remotion | Section 10 |
| Tests | Vitest (logique) et Playwright (parcours complet en mode test) | — |

**Processus.** Deux processus issus du même code : `web` (site, API, webhooks) et `worker` (tâches de fond et planifiées). Le worker ne doit jamais dépendre d'une requête HTTP en cours.

**Hébergement DigitalOcean (formule validée)** : un Droplet 2 vCPU / 4 Go avec sauvegarde hebdomadaire, PostgreSQL managé 1 Go, Spaces pour les fichiers (reçus, exports, vidéos), dans une région européenne. Déploiement en Docker Compose (`web`, `worker`, `caddy` pour le HTTPS automatique), avec une CI GitHub Actions qui teste, construit et déploie. Le domaine rdpflex.com reste chez Hostinger : enregistrements A vers le Droplet, plus les enregistrements DNS du service d'emails sur `notify.rdpflex.com`.

**Modèle de données (tables principales)** : `users`, `locations` (pays, ville, actif), `provider_plans` (fournisseur, code du plan, région, vCPU, RAM, disque, coût, devise, facturation horaire ou mensuelle, licence Windows, frais de localisation, actif), `offers`, `durations`, `price_overrides`, `fx_rates`, `quotes`, `orders`, `payments`, `stripe_events` (identifiant d'événement unique, pour l'idempotence), `servers` (fournisseur, identifiant chez le fournisseur, IP, identifiant, mot de passe chiffré, version Windows, dates, coût réel), `server_events` (chronologie), `renewals`, `email_logs`, `abuse_reports`, `audit_logs`, `settings`.

**Variables d'environnement** à prévoir dans `.env.example` : URL de l'application et de la base, clés Stripe (secrète, publique, secret du webhook), identifiants API de Vultr, Contabo et OVHcloud (vérifie dans leur documentation le mode d'authentification exact de chacun), clé du service d'emails, secret d'authentification, clé de chiffrement des données sensibles, emails administrateurs, et `PROVIDERS_MODE=mock|live`.

## 12. Sécurité, abus et conformité

Une fuite de la base RDPFlex donnerait accès aux serveurs de tous les clients, et un client malveillant peut faire fermer un compte fournisseur entier. La sécurité et la lutte contre les abus font donc partie du produit, pas d'une finition.

**Protection des données.**

- Mots de passe des RDP et clés API chiffrés en base (AES-256-GCM, clé dans une variable d'environnement). Mots de passe des comptes hachés (argon2 ou bcrypt).
- Jamais de mot de passe, clé ou numéro de carte dans les journaux ; masquage automatique dans les logs d'appels API.
- HTTPS partout, cookies sécurisés, protection CSRF, en-têtes de sécurité (dont une CSP), limitation de débit sur la connexion, le tunnel de commande et les webhooks.
- Double authentification obligatoire pour l'admin, journal d'audit de toutes les actions sensibles.

**Fraude et abus.**

- Stripe Radar et 3D Secure ; un litige suspend automatiquement le RDP concerné.
- Limite paramétrable du nombre de RDP actifs pour un compte récent ; blocage d'un client depuis l'admin.
- Port 25 sortant bloqué sur chaque serveur.
- Politique d'utilisation acceptable affichée et acceptée à la commande : spam, hameçonnage, scans et attaques réseau, minage de cryptomonnaie, contenus illégaux interdits.
- Adresse abuse@rdpflex.com : chaque signalement crée un `abuse_report` lié au RDP, avec suspension en un clic.
- Conserver pour chaque commande l'IP du client, l'horodatage et le moyen de paiement, pour répondre aux fournisseurs et aux autorités.

**Exploitation.**

- Suivi des erreurs (Sentry ou équivalent) et surveillance de disponibilité du site avec alerte email.
- Sauvegardes de la base gérées par DigitalOcean, et une procédure de restauration testée et documentée dans `docs/RUNBOOK.md`.

**Textes légaux.** Prépare des modèles de CGV, politique d'utilisation acceptable, confidentialité et remboursement, clairement marqués « à faire valider par un juriste ». Ne présente jamais ces modèles comme définitifs.

## 13. Plan de livraison, critères d'acceptation et questions ouvertes

Livre par phases, dans cet ordre. Une phase n'est terminée que lorsque son critère est vérifié et que je l'ai validée.

| Phase | Contenu | Terminée quand |
| --- | --- | --- |
| 0. État des lieux | Analyse du dépôt, `docs/DESIGN_SYSTEM.md`, proposition de stack, liste de questions | J'ai validé le document et la stack |
| 1. Fondations | Schéma de base, authentification, squelette admin, catalogue initial (offres, villes, plans, durées), paramètres, déploiement de test sur DigitalOcean | L'admin modifie le catalogue ; le site existant fonctionne toujours |
| 2. Site et tunnel | Section offres, configurateur, formulaire progressif, devis figé, module de prix testé | Un client arrive au récapitulatif avec le bon prix, en EUR et en USD |
| 3. Paiement | Stripe Checkout, webhooks idempotents, remboursements | Paiements de test par carte et en USDC de testnet passent la commande à `paid` |
| 4. Provisioning simulé | Machine à états, tâches de fond, MockProvider, page de suivi, emails | Parcours complet de bout en bout en simulation, email d'accès reçu |
| 5. Fournisseurs réels | Adaptateurs Vultr, puis Contabo, puis OVHcloud, testés après mon feu vert | Un vrai RDP est livré et la connexion fonctionne |
| 6. Espace client et cycle de vie | Tableau de bord, renouvellement, rappels, suspension, suppression, page `/guide` | Scénario d'expiration complet testé avec une horloge simulée |
| 7. Back-office complet | Tous les écrans de la section 9, alertes, journal d'audit | Je retrouve la chronologie complète de n'importe quelle commande |
| 8. Vidéos | Projet Remotion, 7 vidéos, intégration dans le site | Toutes les captures et photos sont remplacées |
| 9. Mise en production | Revue de sécurité, Lighthouse, textes légaux, `docs/RUNBOOK.md`, passage en réel | Je valide la mise en ligne |

**Critères d'acceptation globaux :**

- [ ] Une commande passe du choix de l'offre au RDP livré sans aucune intervention humaine.
- [ ] Un même webhook Stripe rejoué ne crée jamais un second serveur.
- [ ] Un fournisseur en échec déclenche le suivant ; si tous échouent, remboursement, email au client et alerte admin.
- [ ] Un RDP non renouvelé est suspendu à l'échéance puis supprimé à la fin du délai de grâce.
- [ ] Aucun nom de fournisseur n'apparaît côté client : un test automatisé parcourt les pages et les emails pour le vérifier.
- [ ] Lighthouse mobile ≥ 90 en performance et en accessibilité sur la page d'accueil.

**Questions à me poser avant les phases concernées :**

1. Quelle société détiendra le compte Stripe (le Bénin n'est pas supporté ; LLC américaine via Stripe Atlas ou autre) ? Cela conditionne aussi le paiement crypto, réservé aux entreprises américaines.
2. Noms, caractéristiques et prix définitifs des trois offres.
3. Durées proposées et durée du délai de grâce.
4. Langue(s) du site et devise affichée par défaut.
5. Prestataire d'emails transactionnels.
6. Faut-il accepter le bitcoin ou d'autres cryptos que les stablecoins ? Si oui, il faut un second prestataire de paiement.
7. Mot de passe dans l'email d'accès, ou lien sécurisé vers l'espace client ?
8. Réponses écrites des fournisseurs sur le droit de revendre des RDP (bloquant pour la phase 5).
9. Accès nécessaires : dépôt Git, compte DigitalOcean, comptes fournisseurs, compte Stripe en mode test.

## Références

- Stripe — accepter les paiements en stablecoins (Checkout)
- Stripe — pays couverts par Stripe Tax (dont le Bénin, produits numériques)
- Remotion — licence et tarifs
- Vultr — serveurs Windows
- Contabo — Windows Server
- OVHcloud — VPS Windows
- Dossier de présentation RDPFlex (modèle, fournisseurs, coûts), établi le 5 octobre 2026
