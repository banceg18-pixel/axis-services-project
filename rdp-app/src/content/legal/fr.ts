// Legal page TEMPLATES (French). They must be reviewed by a lawyer before
// going live (docs/RDPFLEX_SPEC.md §12). Bracketed values depend on the
// company that will hold the Stripe account (open question 1).

export type LegalSection = { title: string; paragraphs: string[]; list?: string[] };
export type LegalDocument = { intro: string; sections: LegalSection[] };

const COMPANY = "[RAISON SOCIALE], [forme juridique] au capital de [montant], immatriculée sous le numéro [numéro] ([pays]), dont le siège est situé [adresse]";

export const legalFr: Record<"cgv" | "aup" | "privacy" | "refund", LegalDocument> = {
  cgv: {
    intro:
      "Les présentes conditions générales de vente encadrent la location de serveurs Windows accessibles à distance (RDP) proposée sur rdpflex.com. Toute commande vaut acceptation des présentes conditions et de la politique d'utilisation acceptable.",
    sections: [
      {
        title: "1. Vendeur",
        paragraphs: [`Le service est vendu par ${COMPANY}, ci-après « RDPFlex ». Contact : support@rdpflex.com.`],
      },
      {
        title: "2. Objet du service",
        paragraphs: [
          "RDPFlex met à disposition du client un serveur virtuel sous Windows Server, accessible par le protocole Bureau à distance (RDP), pour la durée choisie lors de la commande.",
          "Les ressources affichées (processeurs, mémoire, stockage) constituent un minimum : le serveur livré dispose au moins de ces ressources. La ville indiquée est celle du centre de données où le serveur est hébergé. L'infrastructure peut être opérée par des partenaires d'hébergement sélectionnés par RDPFlex.",
        ],
      },
      {
        title: "3. Commande",
        paragraphs: [
          "Le client choisit une configuration, une ville et une durée, crée son compte ou s'y connecte, confirme son adresse e-mail puis accepte les présentes conditions et la politique d'utilisation acceptable.",
          "Le prix affiché au récapitulatif est garanti pendant la durée indiquée (30 minutes par défaut). Au-delà, il est recalculé avant le paiement. La commande est ferme dès la confirmation du paiement.",
        ],
      },
      {
        title: "4. Prix et paiement",
        paragraphs: [
          "Les prix sont indiqués en euros ou en dollars américains selon la devise choisie. [Préciser : prix TTC ou HT, régime de TVA applicable selon la société titulaire et le pays du client.]",
          "Le paiement est unique et intervient à la commande, par carte bancaire ou, en dollars, en stablecoin USDC lorsque ce moyen est proposé. Il est traité par un prestataire de paiement sécurisé ; RDPFlex n'a jamais accès aux données de carte. Aucun abonnement ni prélèvement automatique n'est mis en place.",
        ],
      },
      {
        title: "5. Livraison",
        paragraphs: [
          "Le serveur est créé dès la confirmation du paiement. Le délai de livraison est indicatif (quelques minutes en règle générale). Les accès (adresse, identifiant, mot de passe) sont envoyés par e-mail et restent consultables dans l'espace client.",
          "Si le serveur ne peut pas être livré, le client est remboursé intégralement et automatiquement, et en est informé par e-mail.",
        ],
      },
      {
        title: "6. Durée, renouvellement et fin de location",
        paragraphs: [
          "La location prend fin à la date indiquée dans l'espace client. Le client peut la prolonger avant cette date par un nouveau paiement, sans réinstallation. Des rappels sont envoyés par e-mail avant l'échéance.",
          "Sans renouvellement, le serveur est suspendu à l'échéance (accès coupé, données conservées) pendant le délai de grâce indiqué sur le site, puis supprimé définitivement avec toutes ses données. Il appartient au client de sauvegarder ses données avant la fin de la location.",
        ],
      },
      {
        title: "7. Obligations du client",
        paragraphs: [
          "Le client garde ses identifiants confidentiels, change le mot de passe fourni dès la première connexion, applique les mises à jour de sécurité et dispose des licences nécessaires aux logiciels qu'il installe. Il respecte la politique d'utilisation acceptable.",
        ],
      },
      {
        title: "8. Suspension et résiliation",
        paragraphs: [
          "RDPFlex peut suspendre ou supprimer un serveur sans préavis ni remboursement en cas de violation de la politique d'utilisation acceptable, de contestation de paiement, de fraude ou à la demande d'une autorité compétente.",
        ],
      },
      {
        title: "9. Responsabilité",
        paragraphs: [
          "RDPFlex est tenu d'une obligation de moyens. [Préciser l'engagement de disponibilité éventuel.] RDPFlex n'est pas responsable des dommages indirects ni de la perte de données hébergées par le client. Sa responsabilité est limitée au montant payé pour la location concernée.",
        ],
      },
      {
        title: "10. Droit de rétractation",
        paragraphs: [
          "[À valider : pour un client consommateur, le service étant fourni immédiatement après le paiement à sa demande expresse, le client reconnaît qu'il ne bénéficie plus du droit de rétractation une fois le serveur livré.]",
        ],
      },
      {
        title: "11. Données personnelles",
        paragraphs: ["Le traitement des données personnelles est décrit dans la politique de confidentialité."],
      },
      {
        title: "12. Droit applicable et litiges",
        paragraphs: ["[À définir selon la société titulaire : droit applicable, juridiction compétente, médiation de la consommation le cas échéant.]"],
      },
    ],
  },

  aup: {
    intro:
      "Cette politique précise les usages autorisés des serveurs RDPFlex. Elle protège nos clients, nos partenaires d'hébergement et les réseaux tiers. Elle est acceptée à chaque commande.",
    sections: [
      {
        title: "1. Usages interdits",
        paragraphs: ["Il est notamment interdit d'utiliser un serveur RDPFlex pour :"],
        list: [
          "toute activité illégale dans le pays du client, le pays du centre de données ou ceux des personnes visées ;",
          "l'envoi de courriers non sollicités (spam), l'hameçonnage ou l'usurpation d'identité ;",
          "les scans de ports ou de vulnérabilités, les attaques par déni de service, les tentatives d'intrusion ou de force brute contre des systèmes tiers ;",
          "le minage de cryptomonnaie ;",
          "la diffusion de logiciels malveillants, de contenus illicites ou portant atteinte aux droits de tiers ;",
          "le contournement de mesures de protection ou la revente non autorisée de l'accès.",
        ],
      },
      {
        title: "2. Mesures techniques",
        paragraphs: [
          "Le port 25 sortant (envoi direct d'e-mails) est bloqué sur chaque serveur. RDPFlex peut limiter un usage qui dégrade le service pour les autres clients ou pour ses partenaires.",
        ],
      },
      {
        title: "3. Signalements",
        paragraphs: [
          "Tout abus peut être signalé à abuse@rdpflex.com ou avec le formulaire de la page « Signaler un abus ». Chaque signalement est examiné et rattaché au serveur concerné ; le serveur peut être suspendu immédiatement.",
        ],
      },
      {
        title: "4. Conséquences",
        paragraphs: [
          "Une violation entraîne la suspension immédiate du serveur, sans remboursement, et peut conduire à sa suppression et au blocage du compte. RDPFlex conserve les informations de commande (adresse IP, horodatage, moyen de paiement) et coopère avec ses partenaires d'hébergement et les autorités sur réquisition.",
        ],
      },
    ],
  },

  privacy: {
    intro:
      "Cette politique explique quelles données personnelles RDPFlex collecte, pourquoi, combien de temps elles sont conservées et comment exercer vos droits.",
    sections: [
      {
        title: "1. Responsable du traitement",
        paragraphs: [`${COMPANY}. Contact : support@rdpflex.com.`],
      },
      {
        title: "2. Données collectées",
        paragraphs: ["Nous collectons uniquement les données nécessaires au service :"],
        list: [
          "compte : nom, adresse e-mail, mot de passe (stocké sous forme hachée, jamais en clair) ;",
          "commande : configuration, ville, durée, pays de facturation, montant, moyen de paiement (type uniquement), adresse IP et navigateur au moment de la commande ;",
          "serveur : identifiants d'accès (chiffrés), dates de création et d'expiration ;",
          "échanges avec le support et journaux techniques de sécurité.",
        ],
      },
      {
        title: "3. Finalités et bases légales",
        paragraphs: [
          "Exécution du contrat (création et gestion du compte et des serveurs, e-mails de service), obligations légales (comptabilité, réponses aux autorités), intérêt légitime (prévention de la fraude et des abus, sécurité de la plateforme).",
        ],
      },
      {
        title: "4. Destinataires",
        paragraphs: [
          "Prestataire de paiement, service d'envoi d'e-mails, partenaires d'hébergement des serveurs, et autorités sur réquisition. Aucune donnée n'est vendue. [Préciser les transferts hors de l'Union européenne et les garanties associées.]",
        ],
      },
      {
        title: "5. Durées de conservation",
        paragraphs: ["[À valider] Compte : tant qu'il est actif, puis [durée]. Pièces comptables : [durée légale]. Journaux de sécurité et informations de commande liées aux abus : [durée]."],
      },
      {
        title: "6. Vos droits",
        paragraphs: [
          "Vous pouvez demander l'accès, la rectification, l'effacement ou la portabilité de vos données, ou vous opposer à certains traitements, en écrivant à support@rdpflex.com. Vous pouvez aussi saisir l'autorité de protection des données compétente.",
        ],
      },
      {
        title: "7. Cookies",
        paragraphs: [
          "Le site utilise uniquement des cookies nécessaires : session de connexion, sécurité de la double authentification et mémorisation de la devise choisie. Aucun cookie publicitaire ni traceur tiers n'est utilisé ; les vidéos du site sont servies par RDPFlex, sans lecteur ni service tiers.",
        ],
      },
      {
        title: "8. Sécurité",
        paragraphs: [
          "Mots de passe des serveurs chiffrés en base, connexions chiffrées (HTTPS), double authentification obligatoire pour l'équipe, journal d'audit des actions sensibles. Dans l'espace client, le mot de passe d'un serveur n'est affiché qu'après confirmation du mot de passe du compte, et chaque affichage est enregistré.",
        ],
      },
    ],
  },

  refund: {
    intro: "Cette politique précise dans quels cas une location RDPFlex est remboursée.",
    sections: [
      {
        title: "1. Échec de livraison",
        paragraphs: [
          "Si le serveur ne peut pas être livré, la commande est remboursée intégralement et automatiquement, sur le moyen de paiement utilisé. Vous en êtes informé par e-mail.",
        ],
      },
      {
        title: "2. Après la livraison",
        paragraphs: [
          "Une location livrée n'est pas remboursable, même partiellement, sauf [cas à définir, par exemple une indisponibilité prolongée imputable à RDPFlex]. Le renouvellement étant facultatif, aucune somme n'est prélevée sans action de votre part.",
        ],
      },
      {
        title: "3. Suspension pour abus",
        paragraphs: ["Un serveur suspendu pour violation de la politique d'utilisation acceptable n'est pas remboursé."],
      },
      {
        title: "4. Délais",
        paragraphs: [
          "Un remboursement est déclenché sans délai par RDPFlex. Le délai d'apparition sur votre compte dépend de votre banque ou de votre portefeuille (généralement 5 à 10 jours ouvrés pour une carte).",
        ],
      },
      {
        title: "5. Contact",
        paragraphs: ["Pour toute question : support@rdpflex.com, en indiquant la référence de votre commande."],
      },
    ],
  },
};
