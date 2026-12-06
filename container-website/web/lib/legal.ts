// Legal and information pages, taken from simontransit.com (last updated
// 8 September 2026 on the original site). CMS-ready: these can later be
// sourced from WordPress pages.

export type LegalBlock =
  | string
  | { list: string[] }
  | { table: { head?: string[]; rows: string[][] } };

export interface LegalSection {
  heading: string;
  body: LegalBlock[];
}
export interface LegalDoc {
  title: string;
  updated?: string;
  intro?: string;
  highlights?: { value: string; label: string }[];
  sections: LegalSection[];
}

const EMAIL = "contacts@simontransit.fr";
const PHONE = "07 87 03 61 69";

const IDENTITY_ROWS = [
  ["Dénomination", "Simon Transit"],
  ["Forme juridique", "Entreprise individuelle — Monsieur Willy Simon"],
  ["SIREN", "822 353 405"],
  ["TVA intracommunautaire", "FR57822353405"],
  ["Téléphone", PHONE],
  ["E-mail", EMAIL],
];

export const LEGAL: Record<string, LegalDoc> = {
  "mentions-legales": {
    title: "Mentions légales",
    updated: "8 septembre 2026",
    intro:
      "L'identité complète de l'entreprise derrière ce site, ses obligations, et vos recours. Rien de caché, tout est vérifiable.",
    sections: [
      {
        heading: "Qui édite ce site",
        body: [
          "Simon Transit est une entreprise individuelle immatriculée en France. Ces informations sont librement vérifiables sur les registres publics.",
          "Simon Transit, entreprise individuelle exploitée par Monsieur Willy Simon. Activité : vente et location de conteneurs maritimes et de stockage.",
          {
            table: {
              rows: [
                ["Siège social", "9 rue des Dix Arpents, 28380 Saint-Rémy-sur-Avre, France"],
                ["SIREN", "822 353 405"],
                ["TVA intracommunautaire", "FR57822353405"],
                ["Forme", "Entreprise individuelle"],
              ],
            },
          },
        ],
      },
      {
        heading: "Nous joindre",
        body: [
          "Un interlocuteur direct, pas de standard automatisé. Pour toute question relative au site, à une commande ou à vos données.",
          {
            table: {
              rows: [
                ["Téléphone", PHONE],
                ["E-mail", EMAIL],
                ["Horaires", "Du lundi au vendredi, 8 h – 18 h"],
              ],
            },
          },
        ],
      },
      {
        heading: "Publication",
        body: [
          "En tant qu'entreprise individuelle, le directeur de la publication du site est le chef d'entreprise lui-même, également responsable de la rédaction des contenus.",
          {
            table: {
              rows: [
                ["Directeur de la publication", "Willy Simon"],
                ["Responsable de la rédaction", "Willy Simon"],
              ],
            },
          },
        ],
      },
      {
        heading: "1. Hébergement du site",
        body: [
          "Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.",
          "Conformément à l'article 6 III de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique.",
        ],
      },
      {
        heading: "2. Propriété intellectuelle",
        body: [
          "L'ensemble des éléments composant ce site — textes, photographies, illustrations, logo, icônes, mise en page, structure des pages, descriptions de produits — est protégé par le droit de la propriété intellectuelle et demeure la propriété de Simon Transit ou de ses ayants droit, sauf mention contraire explicite.",
          "Toute reproduction, représentation, modification, publication, adaptation ou exploitation, totale ou partielle, de ces éléments, par quelque procédé que ce soit et sur quelque support que ce soit, est interdite sans autorisation écrite préalable.",
          "Les photographies illustrant ce site sont soit la propriété de Simon Transit, soit utilisées dans le respect des licences accordées par leurs auteurs. Toute utilisation non autorisée du contenu du site est susceptible de constituer un délit de contrefaçon au sens des articles L335-2 et suivants du Code de la propriété intellectuelle.",
        ],
      },
      {
        heading: "3. Contenu du site et limites de responsabilité",
        body: [
          "Simon Transit s'efforce de fournir des informations aussi exactes que possible et de maintenir le site à jour. Les caractéristiques techniques, dimensions et disponibilités indiquées sont données à titre indicatif et peuvent évoluer.",
          "Les dimensions et poids annoncés correspondent aux standards ISO du secteur ; de légères variations peuvent exister d'un fabricant à l'autre. Les photographies de produits d'occasion sont représentatives d'un état général et n'engagent pas au détail près sur l'exemplaire livré, dont l'état précis est décrit sur la fiche produit ou sur le devis.",
          "Simon Transit ne saurait être tenue responsable des dommages directs ou indirects résultant de l'utilisation du site, d'une interruption de service, de la présence d'un virus, ou d'une interprétation erronée des informations publiées. Seuls les éléments figurant sur un devis signé engagent contractuellement l'entreprise.",
        ],
      },
      {
        heading: "4. Liens hypertextes",
        body: [
          "Ce site peut contenir des liens vers des sites tiers. Ces liens sont proposés pour la commodité des utilisateurs ; Simon Transit n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu, leur disponibilité ou leurs pratiques en matière de données personnelles.",
          "La création d'un lien pointant vers ce site est libre, à condition qu'elle ne porte pas atteinte à l'image de l'entreprise et que le site source ne diffuse pas de contenu illicite. Simon Transit se réserve le droit de demander la suppression d'un lien qu'elle jugerait préjudiciable.",
        ],
      },
      {
        heading: "5. Données personnelles et cookies",
        body: [
          "Les données collectées via le formulaire de contact ou lors d'une commande sont destinées exclusivement à Simon Transit, pour le traitement de votre demande et le suivi de la relation commerciale. Elles ne font l'objet d'aucune cession à des tiers à des fins commerciales.",
          "Conformément au RGPD et à la loi Informatique et Libertés, vous disposez de droits d'accès, de rectification, d'effacement, d'opposition, de limitation et de portabilité sur vos données.",
          "Le détail complet des traitements, des durées de conservation, des sous-traitants et des modalités d'exercice de vos droits figure dans notre politique de confidentialité, qui fait partie intégrante des présentes mentions légales.",
          "Ce site utilise uniquement des cookies techniques nécessaires à son fonctionnement. Vous pouvez les accepter, les refuser ou les supprimer via les paramètres de votre navigateur.",
        ],
      },
      {
        heading: "6. Conditions de vente et documents contractuels",
        body: [
          "Les relations commerciales entre Simon Transit et ses clients sont régies par les documents suivants, consultables sur ce site :",
          {
            table: {
              head: ["Document", "Ce qu'il encadre"],
              rows: [
                ["Politique de retours et remboursements", "Rétractation, retours, conteneurs non conformes, annulations, remboursements"],
                ["Paiement et sécurité des transactions", "Moyens de paiement, acomptes, facturation, pénalités de retard, sécurité"],
                ["Système de transport", "Véhicules, déchargement, contraintes d'accès, délais et zones desservies"],
                ["Politique de confidentialité", "Traitement des données personnelles et exercice de vos droits"],
                ["Le devis signé", "Le prix, le modèle, les délais et les conditions propres à votre commande"],
              ],
            },
          },
        ],
      },
      {
        heading: "7. Médiation de la consommation",
        body: [
          "Conformément à l'article L616-1 du Code de la consommation, tout consommateur a le droit de recourir gratuitement à un médiateur de la consommation en vue de la résolution amiable d'un litige l'opposant à un professionnel.",
          "Avant toute saisine du médiateur, le consommateur doit avoir tenté de résoudre le litige directement auprès de Simon Transit par une réclamation écrite, restée sans réponse satisfaisante dans un délai raisonnable.",
          "La Commission européenne met également à disposition une plateforme de règlement en ligne des litiges, accessible à l'adresse ec.europa.eu/consumers/odr.",
        ],
      },
      {
        heading: "8. Droit applicable et juridiction",
        body: [
          "Les présentes mentions légales, ainsi que l'utilisation de ce site, sont soumises au droit français. Elles sont rédigées en langue française, seule version faisant foi.",
          "En cas de litige, et après échec d'une résolution amiable, les tribunaux français sont seuls compétents. Pour les litiges impliquant un client professionnel, compétence est attribuée au tribunal du ressort du siège de Simon Transit, sauf disposition légale impérative contraire.",
          "Si l'une des dispositions des présentes venait à être déclarée nulle ou inapplicable, les autres dispositions conserveraient leur pleine force et leur portée.",
        ],
      },
    ],
  },

  "politique-de-confidentialite": {
    title: "Politique de confidentialité",
    updated: "8 septembre 2026",
    intro:
      "Quelles informations Simon Transit collecte, pourquoi, combien de temps elles sont conservées, et comment vous gardez la main dessus à tout moment.",
    sections: [
      {
        heading: "L'essentiel en quatre points",
        body: [
          {
            list: [
              "Vos informations ne sont ni vendues, ni louées, ni cédées à des tiers à des fins commerciales. Jamais.",
              "Seuls des cookies techniques indispensables au fonctionnement du site sont déposés.",
              "Un simple e-mail suffit pour demander l'accès, la rectification ou l'effacement de vos données.",
              "Toutes les communications avec le site passent par une connexion sécurisée HTTPS/SSL.",
            ],
          },
        ],
      },
      {
        heading: "1. Objet de cette politique",
        body: [
          "Simon Transit accorde de l'importance à la protection de la vie privée des personnes qui visitent son site, demandent un devis ou passent commande. Cette politique de confidentialité décrit de manière transparente les traitements de données personnelles mis en œuvre dans le cadre de notre activité de vente et de location de conteneurs.",
          "Elle est rédigée conformément au Règlement (UE) 2016/679 du 27 avril 2016, dit Règlement général sur la protection des données (RGPD), et à la loi n° 78-17 du 6 janvier 1978 modifiée, dite loi Informatique et Libertés.",
          "Elle s'applique à l'ensemble des pages de ce site, au formulaire de contact, aux demandes de devis, aux commandes passées via la boutique en ligne, ainsi qu'aux échanges par e-mail ou par téléphone qui en découlent. Toute personne utilisant le site est invitée à en prendre connaissance.",
        ],
      },
      {
        heading: "2. Responsable du traitement",
        body: [
          "Le responsable du traitement des données collectées sur ce site est :",
          { table: { head: ["Information", "Détail"], rows: IDENTITY_ROWS } },
          "Compte tenu de la taille de la structure et de la nature des traitements réalisés, Simon Transit n'est pas tenue de désigner un délégué à la protection des données (DPO). Toute demande relative à vos données est traitée directement par le responsable du traitement.",
        ],
      },
      {
        heading: "3. Les données que nous collectons",
        body: [
          "Nous appliquons un principe simple : ne collecter que ce qui est strictement nécessaire pour répondre à votre demande et exécuter votre commande. Aucune donnée n'est collectée à votre insu, et aucun champ de formulaire ne sert à alimenter un fichier commercial.",
          "Selon la manière dont vous interagissez avec nous, les données suivantes peuvent être traitées :",
          {
            list: [
              "Formulaire de contact : nom et prénom, adresse e-mail, numéro de téléphone (facultatif), objet de la demande, contenu de votre message.",
              "Pièce jointe : si vous joignez volontairement un fichier (photo d'un emplacement, plan, devis concurrent), son contenu nous est transmis par e-mail.",
              "Devis et commandes : adresse de livraison, coordonnées de facturation, informations nécessaires à l'organisation du transport (contraintes d'accès, créneau souhaité).",
              "Données techniques : adresse IP, type de navigateur et pages consultées, enregistrées automatiquement par les journaux du serveur pour des raisons de sécurité.",
            ],
          },
        ],
      },
      {
        heading: "4. Pourquoi nous traitons ces données",
        body: [
          "Chaque donnée collectée correspond à une finalité précise. Nous ne réutilisons pas vos informations pour un usage autre que celui pour lequel vous nous les avez confiées.",
          {
            table: {
              head: ["Finalité", "Ce que cela implique concrètement"],
              rows: [
                ["Répondre à vos demandes", "Traiter un message reçu via le formulaire de contact, rappeler un client, envoyer une réponse technique."],
                ["Établir un devis", "Calculer un prix ferme, vérifier la faisabilité d'une livraison à votre adresse."],
                ["Gérer une commande", "Préparer le conteneur, organiser le transport et la mise au sol, assurer le suivi."],
                ["Facturation et comptabilité", "Émettre les factures, conserver les pièces justificatives exigées par la loi."],
                ["Sécurité du site", "Détecter les tentatives d'intrusion, les envois automatisés et les abus du formulaire."],
              ],
            },
          },
        ],
      },
      {
        heading: "5. Bases légales des traitements",
        body: [
          "Le RGPD impose de justifier chaque traitement par une base légale. Voici celles sur lesquelles nous nous appuyons :",
          {
            table: {
              head: ["Traitement", "Base légale"],
              rows: [
                ["Réponse à une demande de contact", "Consentement (article 6.1.a) — vous choisissez de nous écrire"],
                ["Devis, commande, livraison", "Exécution d'un contrat ou de mesures précontractuelles (article 6.1.b)"],
                ["Facturation et archivage comptable", "Obligation légale (article 6.1.c)"],
                ["Journaux de sécurité du serveur", "Intérêt légitime (article 6.1.f) — protéger le site et ses utilisateurs"],
              ],
            },
          },
          "Lorsque le traitement repose sur votre consentement, vous pouvez le retirer à tout moment, sans que cela remette en cause la licéité des traitements effectués auparavant.",
        ],
      },
      {
        heading: "6. Durée de conservation",
        body: [
          "Vos données ne sont pas conservées indéfiniment. Chaque catégorie a une durée de vie définie, au terme de laquelle les informations sont supprimées ou archivées de manière restreinte.",
          {
            table: {
              head: ["Catégorie de données", "Durée de conservation"],
              rows: [
                ["Message de contact sans suite commerciale", "3 ans à compter du dernier échange"],
                ["Devis non concrétisé", "3 ans à compter de l'émission du devis"],
                ["Données client (commande, livraison)", "Durée de la relation commerciale, puis 3 ans"],
                ["Factures et pièces comptables", "10 ans (article L123-22 du Code de commerce)"],
                ["Pièces jointes transmises via le formulaire", "Supprimées dès le traitement de la demande"],
                ["Journaux de connexion du serveur", "12 mois maximum"],
                ["Cookies techniques", "13 mois maximum"],
              ],
            },
          },
        ],
      },
      {
        heading: "7. Qui a accès à vos données",
        body: [
          "Vos données sont traitées par Simon Transit. Elles ne sont ni vendues, ni louées, ni échangées. Elles peuvent toutefois transiter par des prestataires techniques strictement nécessaires au fonctionnement du site et à l'exécution de votre commande :",
          {
            table: {
              head: ["Prestataire", "Rôle", "Données concernées"],
              rows: [
                ["Hébergeur du site", "Stockage et mise en ligne du site", "Données techniques, contenu des formulaires"],
                ["Système de gestion de contenu et boutique", "Gestion du contenu et des commandes", "Données de commande et de compte client"],
                ["Service d'envoi d'e-mails", "Acheminement des messages du formulaire", "Nom, e-mail, message, pièce jointe"],
                ["Transporteur partenaire", "Livraison du conteneur", "Nom, adresse de livraison, téléphone"],
                ["Expert-comptable", "Obligations comptables et fiscales", "Données de facturation"],
              ],
            },
          },
          "Chacun de ces intervenants n'accède qu'aux données nécessaires à sa mission et est tenu à une obligation de confidentialité.",
        ],
      },
      {
        heading: "8. Transferts en dehors de l'Union européenne",
        body: [
          "Nos traitements sont réalisés au sein de l'Union européenne. Si un prestataire technique devait impliquer un transfert de données vers un pays tiers, ce transfert ne serait effectué que vers un pays reconnu comme offrant un niveau de protection adéquat par la Commission européenne, ou encadré par des garanties appropriées telles que les clauses contractuelles types.",
          "Vous pouvez nous demander à tout moment des précisions sur la localisation de vos données.",
        ],
      },
      {
        heading: "9. Sécurité de vos données",
        body: [
          "Nous mettons en œuvre des mesures techniques et organisationnelles raisonnables pour protéger vos données contre la perte, l'accès non autorisé, la divulgation ou la modification :",
          {
            list: [
              "Chiffrement des échanges entre votre navigateur et le site via le protocole HTTPS (certificat SSL).",
              "Accès à l'espace d'administration du site limité aux seules personnes habilitées, protégé par mot de passe.",
              "Limitation du nombre de tentatives de connexion pour bloquer les attaques automatisées.",
              "Mises à jour régulières du système de gestion de contenu et de ses extensions.",
              "Principe de minimisation : moins de données collectées, moins de données exposées.",
            ],
          },
          "Aucun système n'étant infaillible à 100 %, nous nous engageons, en cas de violation de données susceptible d'engendrer un risque pour vos droits, à notifier la CNIL dans les 72 heures et à vous en informer directement lorsque la réglementation l'exige.",
        ],
      },
      {
        heading: "10. Vos droits",
        body: [
          "Le RGPD vous reconnaît un ensemble de droits sur vos données personnelles. Vous pouvez les exercer à tout moment, gratuitement, sans avoir à justifier votre demande.",
          {
            list: [
              "Accès : obtenir la confirmation que des données vous concernant sont traitées, et en recevoir une copie.",
              "Rectification : faire corriger une information inexacte ou compléter une donnée incomplète.",
              "Effacement : demander la suppression de vos données lorsque leur conservation n'est plus justifiée.",
              "Opposition : vous opposer, pour des motifs légitimes, à un traitement de vos données.",
              "Limitation : demander le gel temporaire d'un traitement, le temps qu'une contestation soit examinée.",
              "Portabilité : recevoir vos données dans un format structuré et lisible par machine.",
            ],
          },
          `Comment exercer vos droits ? Adressez simplement votre demande par e-mail à ${EMAIL} ou par téléphone au ${PHONE}, en précisant le droit que vous souhaitez exercer.`,
          "Une réponse vous sera apportée dans un délai maximal d'un mois à compter de la réception de la demande. Ce délai peut être prolongé de deux mois en cas de demande complexe ; vous en seriez alors informé. En cas de doute sérieux sur votre identité, une pièce justificative pourra vous être demandée.",
        ],
      },
      {
        heading: "11. Cookies et traceurs",
        body: [
          "Un cookie est un petit fichier déposé sur votre appareil lors de la consultation d'un site. Tous les cookies ne se valent pas, et nous limitons volontairement leur usage.",
          {
            table: {
              head: ["Type de cookie", "Utilité", "Consentement requis"],
              rows: [
                ["Cookies techniques", "Fonctionnement du panier, de la session et du formulaire de contact", "Non — indispensables au service"],
                ["Cookies de préférence", "Mémoriser vos choix d'affichage", "Non — strictement fonctionnels"],
                ["Cookies de mesure d'audience", "Statistiques de fréquentation anonymisées", "Oui, si activés"],
                ["Cookies publicitaires", "Non utilisés sur ce site", "Sans objet"],
              ],
            },
          },
          "Vous pouvez configurer votre navigateur pour accepter, refuser ou supprimer les cookies à tout moment. Le refus des cookies techniques peut cependant empêcher certaines fonctionnalités du site de fonctionner correctement (notamment le panier de la boutique).",
        ],
      },
      {
        heading: "12. Réclamation et contact",
        body: [
          `Pour toute question relative à cette politique ou au traitement de vos données personnelles, contactez-nous par e-mail à ${EMAIL} ou par téléphone au ${PHONE}.`,
          "Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous disposez du droit d'introduire une réclamation auprès de la Commission nationale de l'informatique et des libertés (CNIL), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou en ligne sur www.cnil.fr.",
          "Évolution de cette politique. Cette politique peut être mise à jour pour tenir compte d'évolutions légales, techniques ou de nos services. La date de dernière mise à jour figure en haut de cette page ; nous vous invitons à la consulter régulièrement.",
        ],
      },
    ],
  },

  "politique-de-retours-et-remboursements": {
    title: "Politique de retours et remboursements",
    updated: "8 septembre 2026",
    intro:
      "Un conteneur ne se renvoie pas comme un colis. Voici, cas par cas, ce qui est possible, dans quels délais, et qui paie quoi.",
    sections: [
      {
        heading: "Trois situations, trois règles",
        body: [
          "Vos droits ne sont pas les mêmes selon que vous achetez un conteneur neuf, un conteneur d'occasion, ou que vous en louez un. Repérez votre cas.",
          {
            table: {
              head: ["Situation", "Ce qui s'applique", "Délais et frais"],
              rows: [
                [
                  "Conteneur neuf",
                  "Garanti sur l'étanchéité et l'intégrité structurelle. Un défaut constaté à la livraison ouvre droit à réparation, remplacement ou remboursement selon la nature du problème.",
                  "Rétractation : 14 jours (particuliers). Signalement d'un défaut : sous 48 h. Frais de retour : à notre charge si le défaut nous est imputable.",
                ],
                [
                  "Conteneur d'occasion",
                  "Vendu dans l'état décrit sur sa fiche produit : traces d'usage, points de rouille de surface et marques antérieures sont normaux et ne constituent pas un défaut.",
                  "Rétractation : 14 jours (particuliers). Écart avec la description : à signaler sous 48 h avec photos. Frais de retour : à votre charge sauf non-conformité avérée.",
                ],
                [
                  "Location",
                  "Pas de retour à proprement parler, mais une restitution encadrée : état des lieux d'entrée et de sortie, et facturation éventuelle des dégradations hors usure normale.",
                  "Préavis : selon contrat. État des lieux : contradictoire, à la restitution. Dépôt de garantie : restitué après contrôle.",
                ],
              ],
            },
          },
        ],
      },
      {
        heading: "La procédure, étape par étape",
        body: [
          {
            list: [
              `Votre demande : e-mail à ${EMAIL} avec votre numéro de commande, la raison de la demande et, si un défaut est en cause, des photos nettes du problème et de l'ensemble du conteneur.`,
              "Examen : réponse sous 48 h ouvrées. Selon les cas, une visite ou des photos complémentaires peuvent être demandées pour qualifier précisément le problème.",
              "Solution : réparation sur place, remplacement, reprise ou remboursement partiel — la solution retenue vous est confirmée par écrit, avec les délais associés.",
              "Reprise et remboursement : si une reprise est nécessaire, elle est planifiée comme une livraison. Le remboursement intervient sous 14 jours après réception ou constat.",
            ],
          },
        ],
      },
      {
        heading: "Les délais à retenir",
        body: [
          "Un délai dépassé fait perdre le bénéfice du recours correspondant. Notez-les dès la réception de votre conteneur.",
          {
            table: {
              head: ["Situation", "Délai", "Point de départ"],
              rows: [
                ["Signaler un dommage ou une non-conformité", "48 heures", "Réception du conteneur"],
                ["Exercer son droit de rétractation (particulier)", "14 jours", "Réception du conteneur"],
                ["Retourner le bien après rétractation", "14 jours", "Notification de la rétractation"],
                ["Remboursement par Simon Transit", "14 jours maximum", "Réception du bien ou preuve d'expédition"],
                ["Réponse à une demande d'annulation", "48 h ouvrées", "Réception de votre demande"],
              ],
            },
          },
        ],
      },
      {
        heading: "1. Droit de rétractation : qui, quand, comment",
        body: [
          "Conformément aux articles L221-18 et suivants du Code de la consommation, tout consommateur particulier ayant commandé à distance dispose de 14 jours à compter de la réception du bien pour se rétracter, sans avoir à se justifier ni à payer de pénalité.",
          "Ce droit ne s'applique pas aux clients professionnels agissant dans le cadre de leur activité : leurs commandes sont régies par les conditions de vente et le Code de commerce.",
          `Comment l'exercer : envoyez un e-mail non ambigu à ${EMAIL} indiquant votre volonté de vous rétracter, avec votre numéro de commande. Une confirmation de réception vous est adressée. Le conteneur doit ensuite être remis à disposition dans son état d'origine, complet et non utilisé, dans les 14 jours suivant votre notification.`,
          "Coût du retour : le transport de retour d'un conteneur représente un coût réel important (camion-grue, chauffeur, carburant). Il reste à la charge du consommateur qui se rétracte, conformément à l'article L221-23, sauf si le retour est dû à une erreur ou un défaut de notre part. Le montant vous est communiqué avant l'organisation de la reprise.",
        ],
      },
      {
        heading: "2. Les exceptions : ce qui n'est pas repris",
        body: [
          "Certains biens sont expressément exclus du droit de rétractation par l'article L221-28 du Code de la consommation. Concrètement, dans notre activité :",
          {
            list: [
              "Les conteneurs aménagés sur mesure : bureau, sanitaire, atelier, local technique réalisé selon votre cahier des charges.",
              "Les conteneurs personnalisés : peinture dans un coloris RAL spécifique, découpe d'ouverture, pose de fenêtre ou de porte à votre demande.",
              "Les biens modifiés après livraison : dès lors que vous avez percé, soudé, peint ou transformé le conteneur.",
              "Les dommages d'usage : détérioration résultant d'un stockage inadapté, d'une surcharge ou d'une manutention par vos soins.",
            ],
          },
          "Ces exclusions sont rappelées sur le devis lorsqu'elles s'appliquent à votre commande : vous savez donc avant de signer si votre conteneur est reprenable ou non.",
        ],
      },
      {
        heading: "3. Le contrôle à la livraison, votre meilleure protection",
        body: [
          "Cinq minutes de vérification avec le chauffeur encore sur place valent mieux que trois semaines d'échanges de photos. C'est le moment où vous pouvez tout faire acter sur le bon de livraison. Ce qu'il faut regarder, dans l'ordre :",
          {
            list: [
              "ouverture et fermeture complètes des deux portes, état des joints ;",
              "absence de perforation ou de déformation majeure sur les parois et le toit ;",
              "état du plancher à l'intérieur, en entrant ;",
              "pour un frigorifique : démarrage du groupe et descente en température ;",
              "conformité du modèle livré au bon de commande (taille, type, coloris).",
            ],
          },
          "En cas d'anomalie, mentionnez-la immédiatement sur le bon de livraison et prenez des photos. Un bon signé sans réserve rend ensuite toute contestation beaucoup plus difficile. Contactez-nous ensuite sous 48 heures : passé ce délai, il devient très difficile d'établir si le dommage est antérieur ou postérieur à la livraison.",
          "Après examen, nous proposons selon la nature du problème : une réparation sur site, le remplacement du conteneur, ou un remboursement total ou partiel.",
        ],
      },
      {
        heading: "4. Annulation d'une commande en cours",
        body: [
          "Une demande d'annulation doit nous parvenir le plus tôt possible. Les conséquences dépendent de l'avancement de la commande :",
          {
            table: {
              head: ["État de la commande", "Annulation possible ?", "Frais éventuels"],
              rows: [
                ["Devis non encore validé", "Oui, sans formalité", "Aucun"],
                ["Commande validée, conteneur non préparé", "Oui", "Aucun ou frais administratifs minimes"],
                ["Conteneur réservé et préparé", "Oui", "Frais de préparation et d'immobilisation"],
                ["Transport planifié ou en cours", "Sous réserve", "Frais de transport engagés"],
                ["Aménagement sur mesure lancé", "Non", "Travaux engagés dus"],
              ],
            },
          },
        ],
      },
      {
        heading: "5. Remboursements",
        body: [
          "Lorsqu'un remboursement est accepté, il est effectué par le même moyen de paiement que celui utilisé lors de la commande, sauf accord exprès pour un autre moyen. Aucun frais ne vous est facturé pour l'opération de remboursement elle-même.",
          "Le délai maximal est de 14 jours à compter de la récupération du bien ou de la preuve de son expédition. En pratique, un remboursement par virement est généralement traité sous quelques jours ouvrés une fois le conteneur repris et contrôlé.",
          "Le montant remboursé correspond au prix du bien. Les frais de transport de retour, lorsqu'ils sont à votre charge, peuvent en être déduits ; le décompte vous est communiqué par écrit avant l'opération.",
        ],
      },
      {
        heading: "6. Location : restitution du conteneur",
        body: [
          "À la fin d'une location, le conteneur fait l'objet d'un état des lieux contradictoire, comparé à celui établi au départ. Sont considérés comme usure normale : les micro-rayures, la patine de la peinture, l'usure des joints liée au temps.",
          "Peuvent en revanche être facturés : les perforations, les déformations, les portes forcées ou voilées, un plancher percé, des résidus ou déchets laissés à l'intérieur, ou une peinture appliquée sans accord. Le montant est établi sur devis de remise en état et déduit du dépôt de garantie ; le solde vous est restitué.",
          "Un conteneur rendu propre et vide, dans les délais convenus, ne donne lieu à aucune retenue.",
        ],
      },
      {
        heading: "7. Contact service après-vente",
        body: [
          "Un problème, un doute, une demande de reprise : le plus rapide reste le téléphone, et le plus traçable reste l'e-mail. Les deux fonctionnent.",
          {
            table: {
              head: ["Canal", "Coordonnées", "À préciser"],
              rows: [
                ["E-mail", EMAIL, "N° de commande, description, photos"],
                ["Téléphone", PHONE, "N° de commande et date de livraison"],
              ],
            },
          },
        ],
      },
    ],
  },

  "paiement-securite": {
    title: "Paiement & sécurité des transactions",
    updated: "8 septembre 2026",
    intro:
      "Comment régler votre commande, à quel moment, et ce qu'on met en place pour que votre argent et vos données bancaires ne prennent aucun risque.",
    sections: [
      {
        heading: "Deux moyens de paiement",
        body: [
          "Pas de solution exotique, pas d'intermédiaire inutile : le virement pour les commandes sur devis, la carte pour les achats en ligne.",
          {
            table: {
              head: ["Moyen", "Fonctionnement", "En pratique"],
              rows: [
                [
                  "Virement bancaire",
                  "Le mode de règlement principal pour les commandes sur devis. Nos coordonnées bancaires (IBAN/BIC) figurent sur le devis et sur la facture pro forma. Le paiement se fait directement de votre banque à la nôtre, sans intermédiaire.",
                  "Devise : euros (€) uniquement. Référence à indiquer : votre nom + numéro de devis. Délai de traitement : 1 à 3 jours ouvrés selon les banques.",
                ],
                [
                  "Carte bancaire",
                  "Disponible pour les commandes passées directement en boutique en ligne. La transaction est traitée par une plateforme de paiement sécurisée : nous ne voyons jamais votre numéro de carte, et il n'est stocké nulle part sur nos serveurs.",
                  "Cartes acceptées : selon les modalités du devis. Sécurité : chiffrement SSL + authentification bancaire. Validation : immédiate après autorisation.",
                ],
              ],
            },
          },
        ],
      },
      {
        heading: "Quand payez-vous, exactement ?",
        body: [
          "Aucun paiement n'est demandé tant que vous n'avez pas validé un devis. Une fois la commande lancée, l'échéancier est toujours le même et figure noir sur blanc sur votre document.",
          {
            table: {
              head: ["Étape", "Ce qui est dû", "Ce que ça déclenche"],
              rows: [
                ["Demande de devis", "Rien", "Étude de votre besoin, réponse sous 24 h ouvrées"],
                ["Validation du devis", "Acompte (montant indiqué sur le devis)", "Réservation du conteneur et lancement de la commande"],
                ["Avant expédition", "Solde, sauf accord écrit différent", "Planification du transport et confirmation du créneau"],
                ["Livraison", "Rien de plus : le déchargement est inclus", "Remise du conteneur et vérification sur place"],
                ["Après livraison", "Rien", "Émission et envoi de la facture définitive"],
              ],
            },
          },
          "Pour une location, le fonctionnement diffère : un dépôt de garantie est demandé au départ, puis la facturation se fait périodiquement selon la durée convenue au contrat. Le dépôt est restitué après l'état des lieux de restitution.",
        ],
      },
      {
        heading: "Ce qu'on met en place pour vous protéger",
        body: [
          "La fraude au faux fournisseur et au faux RIB est le premier risque sur ce type de transaction. Voilà comment on la rend difficile.",
          {
            list: [
              "Connexion chiffrée : l'intégralité du site est servie en HTTPS avec un certificat SSL, vos données ne circulent jamais en clair.",
              "Aucune donnée bancaire stockée : nous ne conservons ni numéro de carte, ni cryptogramme. Seules les preuves de paiement nécessaires à la comptabilité sont archivées.",
              "Contrôle manuel : chaque paiement reçu est rapproché manuellement de la commande correspondante avant lancement.",
              "RIB unique : notre RIB ne change pas d'une commande à l'autre. Toute demande de virement vers un autre compte doit être considérée comme suspecte.",
            ],
          },
          `Simon Transit ne vous demandera jamais, par e-mail seul, de régler sur un compte bancaire différent de celui figurant sur votre devis. Si vous recevez un message annonçant un changement de RIB, même avec notre nom et notre logo, ne virez rien : appelez le ${PHONE} pour vérifier de vive voix. C'est le seul moyen fiable de déjouer une usurpation d'identité bancaire.`,
        ],
      },
      {
        heading: "À quoi ressemble votre facture",
        body: [
          "Chaque facture émise par Simon Transit reprend la même structure : le détail de la prestation, le montant hors taxes, la TVA au taux applicable, le total TTC, et le rappel de l'acompte déjà versé.",
          "Le transport et la mise au sol apparaissent explicitement : c'est une ligne à part entière, même lorsqu'elle est incluse dans le prix. Vous savez ainsi exactement ce que vous payez, et ce qui est offert.",
          "La facture définitive vous parvient par e-mail au format PDF après validation du paiement, et reste disponible sur simple demande pendant 10 ans.",
          {
            table: {
              rows: [
                ["Conteneur 20 pieds Dry — occasion, contrôle étanche", "1 590,00 €"],
                ["Transport et mise au sol par camion-grue", "Inclus"],
                ["Total HT", "1 590,00 €"],
                ["TVA 20 % — FR57822353405", "318,00 €"],
                ["Total TTC", "1 908,00 €"],
                ["Acompte déjà réglé à la commande (30 %)", "– 572,40 €"],
                ["Solde dû avant expédition", "1 335,60 €"],
              ],
            },
          },
          "Exemple illustratif. SIREN 822 353 405 · TVA FR57822353405 · Règlement par virement : indiquez votre nom et le numéro de facture en référence.",
        ],
      },
      {
        heading: "1. Coordonnées bancaires et référence de virement",
        body: [
          "Nos coordonnées bancaires (IBAN et BIC) vous sont communiquées sur le devis, puis rappelées sur la facture pro forma. Elles ne sont jamais transmises par un autre canal.",
          "Pour que votre règlement soit identifié sans délai, indiquez en libellé de virement :",
          { list: ["votre nom ou votre raison sociale ;", "le numéro du devis ou de la commande."] },
          "Un virement sans référence identifiable peut retarder le lancement de votre commande de plusieurs jours, le temps du rapprochement bancaire.",
        ],
      },
      {
        heading: "2. Validation de la commande",
        body: [
          "Dès réception de l'acompte ou du règlement intégral, vous recevez une confirmation par e-mail. C'est ce message qui fait foi : il récapitule le conteneur commandé, le montant reçu, le solde éventuel restant dû et la fenêtre de livraison prévue.",
          "Aucun conteneur n'est réservé, préparé ou expédié avant réception effective du règlement prévu. Cette règle protège autant nos clients que notre planning : elle évite qu'un conteneur soit bloqué pour une commande qui ne se concrétise pas.",
        ],
      },
      {
        heading: "3. Retard, incident et impayé",
        body: [
          "Un retard de règlement entraîne, dans l'ordre : la suspension du traitement de la commande, le report du créneau de livraison, puis, après relance restée sans réponse, l'annulation de la commande.",
          "Pour les clients professionnels, conformément à l'article L441-10 du Code de commerce, tout retard de paiement donne lieu de plein droit :",
          {
            table: {
              head: ["Élément", "Montant / taux"],
              rows: [
                ["Pénalités de retard", "Taux d'intérêt légal majoré, appliqué au montant TTC restant dû"],
                ["Indemnité forfaitaire de recouvrement", "40 € par facture impayée"],
                ["Frais de recouvrement supplémentaires", "Sur justificatifs, si les frais réels dépassent le forfait"],
              ],
            },
          },
          "Ces dispositions ne s'appliquent pas aux particuliers, qui restent régis par le droit de la consommation.",
        ],
      },
      {
        heading: "4. Facturation",
        body: [
          "Une facture conforme est établie après validation du paiement et transmise par e-mail au format PDF. Elle mentionne l'identification complète de Simon Transit (SIREN 822 353 405, TVA FR57822353405), le détail de la prestation, le montant HT, le taux et le montant de TVA, et le total TTC.",
          "Vos factures sont archivées pendant 10 ans conformément à l'article L123-22 du Code de commerce. Un duplicata peut vous être renvoyé à tout moment sur simple demande, sans frais.",
        ],
      },
      {
        heading: "5. Votre part de responsabilité",
        body: [
          "La sécurité d'une transaction repose aussi sur votre environnement. Quelques réflexes simples :",
          {
            list: [
              "Ne communiquez jamais vos identifiants bancaires par e-mail ou par téléphone, à personne.",
              "Vérifiez l'adresse du site dans votre navigateur avant de saisir des informations de paiement.",
              "Évitez les réseaux Wi-Fi publics pour valider une transaction.",
              "Maintenez votre appareil et votre navigateur à jour.",
              "Au moindre doute sur un message reçu en notre nom, appelez-nous avant d'agir.",
            ],
          },
          "Simon Transit ne peut être tenue responsable d'une fraude résultant de la compromission de vos propres équipements ou de la divulgation de vos identifiants à un tiers.",
        ],
      },
      {
        heading: "6. Contact",
        body: [
          "Pour toute question relative à un paiement, un acompte, une facture ou un doute sur un message reçu en notre nom :",
          {
            table: {
              head: ["Canal", "Coordonnées", "Délai de réponse"],
              rows: [
                ["E-mail", EMAIL, "Sous 24 h ouvrées"],
                ["Téléphone", PHONE, "Immédiat aux heures ouvrées (lun.-ven., 8 h-18 h)"],
              ],
            },
          },
        ],
      },
    ],
  },

  "systeme-de-transport": {
    title: "Notre système de transport",
    intro:
      "Un conteneur de 20 pieds vide pèse près de 2,3 tonnes. Le livrer chez vous n'a rien d'anodin : voici précisément comment on s'y prend, avec quels véhicules, et ce que vous devez préparer.",
    highlights: [
      { value: "France", label: "Métropole couverte en totalité" },
      { value: "5-10 j", label: "Délai moyen après validation du devis" },
      { value: "2,3 t", label: "Poids à vide d'un 20 pieds standard" },
      { value: "0 €", label: "Coût du déchargement : toujours inclus" },
    ],
    sections: [
      {
        heading: "Pourquoi la route, et pas autre chose",
        body: [
          "Pour un conteneur destiné à rester chez vous, le transport routier est le seul mode réellement pertinent. Le maritime et le ferroviaire déplacent des volumes entre plateformes ; le camion, lui, va du dépôt jusqu'à l'endroit exact où vous voulez poser la caisse, sans rupture de charge.",
          "Concrètement, cela signifie un seul intervenant, un seul horaire à caler, et aucune manutention intermédiaire pendant laquelle le conteneur pourrait être abîmé.",
          "La grande majorité de nos livraisons se font avec un camion équipé d'une grue hydraulique : le chauffeur décharge et positionne lui-même le conteneur au sol. Vous n'avez besoin d'aucun engin de manutention de votre côté.",
        ],
      },
      {
        heading: "Trois configurations de véhicules",
        body: [
          "Le véhicule n'est pas choisi au hasard : il dépend de la taille du conteneur, du poids à lever et surtout de ce que votre accès permet.",
          {
            table: {
              head: ["Véhicule", "Usage", "Caractéristiques"],
              rows: [
                [
                  "Semi-remorque plateau",
                  "La solution la plus économique, quand vous disposez d'un moyen de déchargement sur place (chariot élévateur, grue mobile, quai). L'ensemble tracteur + plateau nécessite une aire de manœuvre dégagée.",
                  "Pour : 20 à 40 pieds · Longueur : ~16 m · Déchargement : à votre charge",
                ],
                [
                  "Porteur-grue",
                  "Notre configuration la plus courante. Le bras-grue de 10 à 11 m soulève le conteneur et le dépose exactement à l'emplacement voulu, y compris par-dessus une clôture basse ou une haie.",
                  "Pour : 10 à 20 pieds · Longueur : 10 à 12 m · Déchargement : inclus",
                ],
                [
                  "Semi à bras-grue ou side-loader",
                  "Pour les 40 et 45 pieds, ou pour un déchargement latéral en espace contraint. Le side-loader dépose la caisse le long du camion, ce qui évite d'avoir à la faire pivoter sur place.",
                  "Pour : 40 à 45 pieds · Longueur : ~20 m · Déchargement : inclus",
                ],
              ],
            },
          },
        ],
      },
      {
        heading: "Récapitulatif : quel camion pour quelle commande ?",
        body: [
          {
            table: {
              head: ["Votre commande", "Véhicule prévu", "Encombrement à prévoir", "Déchargement"],
              rows: [
                ["1 conteneur 10 ou 20 pieds", "Porteur-grue", "10 à 12 m de long, 3 m de large", "Inclus, mise au sol par grue"],
                ["2 conteneurs 20 pieds", "Porteur-grue + remorque attelée", "Jusqu'à 20 m de long", "Inclus, en deux mouvements"],
                ["1 conteneur 40 ou 45 pieds", "Semi à bras-grue ou side-loader", "~20 m de long", "Inclus, dépose latérale"],
                ["Conteneur aménagé (bureau, sanitaire)", "Porteur-grue avec élingues adaptées", "10 à 12 m de long", "Inclus, pose délicate"],
                ["Vous disposez d'un engin de levage", "Semi-remorque plateau", "~16 m de long", "À votre charge, tarif réduit"],
              ],
            },
          },
        ],
      },
      {
        heading: "Le déroulé d'une livraison",
        body: [
          "De la validation du devis jusqu'au départ du chauffeur, quatre étapes, sans surprise.",
          {
            list: [
              "Planification : une fois le devis validé, on vous appelle pour fixer une date et un créneau horaire. C'est aussi le moment où l'on passe en revue votre accès.",
              "Départ : le conteneur part du dépôt avec le véhicule adapté. Le chauffeur vous prévient en général le matin même de son heure d'arrivée estimée.",
              "Mise au sol : déploiement des stabilisateurs, levage, positionnement au centimètre près à l'endroit convenu. Comptez 30 à 60 minutes sur site.",
              "Vérification : vous contrôlez avec le chauffeur l'état du conteneur, l'ouverture des portes et le calage avant qu'il ne reparte.",
            ],
          },
        ],
      },
      {
        heading: "Préparer votre terrain : la check-list",
        body: [
          "90 % des livraisons qui se passent mal ont la même cause : un accès qui n'avait pas été vérifié avant. Quelques minutes de préparation évitent un déplacement à vide (facturé) et plusieurs jours de report.",
          {
            table: {
              head: ["Point à vérifier", "Ce qu'il faut", "Si ce n'est pas possible"],
              rows: [
                ["Sol d'accueil", "Plat, stable, portant (béton, gravier compacté, terre ferme)", "Prévoir des plots ou des rails de répartition, on vous conseille"],
                ["Largeur d'accès", "3,5 m minimum pour un porteur, 4 m confortable", "Signalez-le : un véhicule plus court peut parfois être trouvé"],
                ["Hauteur libre", "4,5 m sans branches, câbles ni auvent au-dessus du trajet", "Élagage préalable, ou changement d'emplacement de pose"],
                ["Zone de manœuvre", "Le camion doit pouvoir se positionner et déployer sa grue", "Pose en limite de propriété puis déplacement à votre charge"],
                ["Présence sur place", "Une personne pour valider l'emplacement exact", "Envoyez-nous un plan ou une photo annotée à l'avance"],
              ],
            },
          },
          "Rue étroite, terrain en pente, sol meuble, cour intérieure, ligne électrique basse : rien de tout cela n'est rédhibitoire, à condition d'être connu au moment du devis. Un camion qui se présente et ne peut pas décharger repart à vide, et le déplacement reste dû. Une photo de l'accès envoyée par e-mail suffit généralement à lever le doute.",
        ],
      },
      {
        heading: "Zones desservies et délais",
        body: [
          "Nous livrons l'ensemble de la France métropolitaine. Le délai annoncé sur votre devis est un délai ferme : il court à partir de la validation de la commande et du règlement de l'acompte.",
          "Comptez généralement 5 à 10 jours ouvrés. Ce délai dépend de trois facteurs : la disponibilité du modèle choisi, votre éloignement, et la charge du planning de transport à la période concernée. Pour un conteneur aménagé sur mesure, le délai de fabrication s'ajoute et vous est communiqué séparément.",
          "La livraison en zone de montagne, sur les îles ou dans un centre-ville à accès réglementé fait l'objet d'une étude spécifique : dites-le nous dès la demande de devis, on vous répond sous 24 h avec une solution chiffrée.",
        ],
      },
    ],
  },

  "traitement-anti-corrosion": {
    title: "Traitement anti-corrosion",
    intro:
      "La rouille ne prévient pas : elle s'installe sous la peinture, ronge la tôle et finit par percer. Voici comment on l'arrête, et pour combien de temps.",
    highlights: [
      { value: "10-15 ans", label: "Durée de vie du traitement" },
      { value: "2 couches", label: "Primaire époxy + finition marine" },
      { value: "100 %", label: "Conteneurs contrôlés avant livraison" },
      { value: "RAL", label: "Coloris au choix sur demande" },
    ],
    sections: [
      {
        heading: "Pourquoi un conteneur rouille",
        body: [
          "Un conteneur maritime est fabriqué en acier Corten, conçu pour résister à l'air salin. Résister ne veut pas dire être immunisé : au bout de quelques années d'exposition, la couche de peinture d'origine se micro-fissure. L'humidité s'infiltre, l'oxydation démarre sous la peinture, et le phénomène s'accélère de lui-même.",
          "Les points faibles sont toujours les mêmes : les angles, les cordons de soudure, le bas de caisse au contact du sol, et le pourtour des portes où les joints travaillent.",
          "Un traitement appliqué avant que la corrosion ne perce coûte une fraction du prix d'une réparation de tôle. Après perforation, il faut découper, souder, puis traiter : la facture change d'ordre de grandeur.",
        ],
      },
      {
        heading: "Notre méthode en quatre étapes",
        body: [
          "Chaque étape conditionne la suivante. Sauter la préparation, c'est garantir que la peinture cloque dans les 18 mois.",
          {
            list: [
              "Diagnostic : examen de la tôle, repérage des zones déjà oxydées, évaluation de la profondeur d'attaque. On vous dit si un traitement suffit ou si une réparation est nécessaire.",
              "Préparation : décapage de l'ancienne peinture et de la rouille jusqu'à l'acier sain, dégraissage, dépoussiérage. C'est l'étape la plus longue, et la moins négociable.",
              "Application : primaire époxy riche en zinc pour la protection cathodique, puis deux couches de peinture marine appliquées au pistolet, avec respect des temps de séchage.",
              "Contrôle : vérification de l'uniformité, de l'épaisseur et de l'adhérence après séchage complet. Un défaut constaté est repris avant remise du conteneur.",
            ],
          },
        ],
      },
      {
        heading: "Ce que comprend la prestation",
        body: [
          {
            table: {
              head: ["Poste", "Détail", "Inclus"],
              rows: [
                ["Sablage", "Décapage complet des surfaces traitées", "Oui"],
                ["Primaire anti-corrosion", "Époxy riche en zinc, protection cathodique", "Oui"],
                ["Peinture de finition", "Deux couches de peinture marine extérieure", "Oui"],
                ["Zones sensibles", "Reprise des angles, soudures, bas de caisse, pourtour des portes", "Oui"],
                ["Contrôle qualité", "Vérification adhérence et uniformité avant remise", "Oui"],
                ["Coloris RAL spécifique", "Teinte personnalisée au choix", "Sur devis"],
                ["Traitement intérieur", "Sol et parois intérieures", "Sur devis"],
                ["Réparation de tôle percée", "Découpe et soudure préalables", "Sur devis"],
              ],
            },
          },
        ],
      },
      {
        heading: "Résultat attendu",
        body: [
          {
            list: [
              "Résistance à l'humidité : indispensable près du littoral ou en climat humide, là où la corrosion progresse deux à trois fois plus vite.",
              "Tenue aux UV : la finition marine limite le farinage et la perte de teinte, même en exposition permanente au soleil.",
              "Résistance chimique : projections d'huile, de carburant ou de produits d'entretien courants n'attaquent pas le revêtement.",
              "Valeur préservée : un conteneur traité à temps se garde plusieurs années de plus, et se revend nettement mieux.",
            ],
          },
        ],
      },
      {
        heading: "Pour quels conteneurs ?",
        body: [
          {
            list: [
              "Conteneurs stockés en extérieur toute l'année : sans abri, l'exposition est continue.",
              "Conteneurs d'occasion présentant des premiers points de rouille : c'est le moment idéal, avant perforation.",
              "Conteneurs aménagés (bureau, atelier, sanitaire) : l'enveloppe protège un investissement bien plus coûteux que la caisse elle-même.",
              "Conteneurs situés près du littoral ou en zone industrielle à atmosphère agressive.",
              "Flottes d'entreprise : harmonisation de la teinte et entretien programmé sur plusieurs unités.",
            ],
          },
          "À l'inverse, un conteneur neuf destiné à un usage intérieur ou de courte durée n'a généralement pas besoin d'un traitement complémentaire : on vous le dira franchement plutôt que de vous vendre une prestation inutile.",
        ],
      },
    ],
  },
};
