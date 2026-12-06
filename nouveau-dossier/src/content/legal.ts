// Texts of the legal pages. These details come from the supplied company and
// banking documents; have them validated by a legal professional before launch.

export type LegalBlock =
  | string
  | { list: string[] }
  | { fields: [label: string, value: string][] };

export interface LegalSection {
  title: string;
  body: LegalBlock[];
}

export interface LegalDocument {
  route: string;
  title: string;
  intro: string;
  sections: LegalSection[];
}

export const LEGAL_MENTIONS: LegalDocument = {
  route: "/mentions-legales/",
  title: "Mentions légales",
  intro:
    "Conformément aux dispositions des articles 6-III et 19 de la Loi n° 2004-575 du 21 juin 2004 pour la Confiance dans l'économie numérique (L.C.E.N.), il est porté à la connaissance des utilisateurs et visiteurs du site les présentes mentions légales.",
  sections: [
    {
      title: "1. Éditeur et exploitant du site",
      body: [
        {
          fields: [
            ["Dénomination sociale", "REIMS GOLD"],
            ["Enseigne / Nom commercial", "Maison Joubert"],
            ["Forme juridique", "SARL, société à responsabilité limitée"],
            ["Capital social", "1 000,00 €"],
            ["Numéro SIREN", "823 456 777"],
            ["Numéro SIRET (siège)", "823 456 777 00015"],
            ["Inscription au RCS", "Inscrit au greffe de REIMS le 02/11/2016"],
            ["Numéro RCS", "823 456 777 R.C.S. Reims"],
            ["Siège social", "3 Rue Émile Zola, 51100 Reims, France"],
            ["Établissement", "65 Rue d'Aigremont, 78300 Poissy"],
            ["Téléphone", "+33 1 83 75 01 21"],
            ["Email de contact", "contacts@maisonjoubert.shop"],
            ["Activité principale", "Achat, vente, négoce de métaux précieux, or d'investissement, bijoux et numismatique"],
            ["Dirigeant / Gérant", "Jasmine Touvoli"],
          ],
        },
      ],
    },
    {
      title: "2. Traçabilité financière et contrôle des opérations",
      body: [
        "S'agissant d'opérations sur des métaux précieux et produits d'investissement, nos opérations sont soumises à une stricte traçabilité financière et aux obligations légales de lutte contre le blanchiment et le financement du terrorisme (LCB-FT).",
      ],
    },
    {
      title: "3. Propriété intellectuelle",
      body: [
        "L’ensemble des éléments composant ce site, notamment sa structure, ses textes, visuels, photographies, logos, graphismes, éléments techniques et bases de données, est protégé par les dispositions relatives à la propriété intellectuelle.",
        "Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est strictement interdite sans autorisation préalable écrite de l’éditeur.",
        "Toute utilisation non autorisée de tout ou partie du site ou de ses contenus pourra donner lieu aux actions et recours prévus par la législation en vigueur.",
      ],
    },
    {
      title: "4. Protection des données personnelles",
      body: [
        "Les données personnelles collectées par l’intermédiaire du site sont traitées conformément à la réglementation applicable en matière de protection des données personnelles, notamment au Règlement Général sur la Protection des Données (RGPD).",
        "L’utilisateur dispose, dans les conditions prévues par la réglementation, de droits d’accès, de rectification, d’effacement, de limitation et d’opposition concernant ses données personnelles.",
        "Pour toute demande relative au traitement des données personnelles, l’utilisateur peut contacter notre délégué par email à : contacts@maisonjoubert.shop. Le détail des traitements figure dans notre politique de confidentialité.",
      ],
    },
  ],
};

export const LEGAL_PRIVACY: LegalDocument = {
  route: "/politique-de-confidentialite/",
  title: "Politique de confidentialité",
  intro:
    "Cette politique explique quelles données personnelles sont collectées sur ce site, pourquoi, combien de temps elles sont conservées et comment exercer vos droits.",
  sections: [
    {
      title: "1. Responsable du traitement",
      body: [
        "Le responsable du traitement des données est l’éditeur du site, dont l’identité et le siège social figurent dans les mentions légales. Email de contact : contacts@maisonjoubert.shop.",
      ],
    },
    {
      title: "2. Données collectées et finalités",
      body: [
        "Selon les services que vous utilisez, nous collectons uniquement les données nécessaires :",
        {
          list: [
            "Formulaire de contact : nom, prénom, adresse e-mail, téléphone, message — pour répondre à votre demande.",
            "Prise de rendez-vous : nom, prénom, e-mail, téléphone, date, heure et objet du rendez-vous — pour gérer et confirmer votre rendez-vous.",
            "Demande d’estimation : coordonnées et description des objets — pour établir l’estimation demandée.",
            "Commande : identité, adresse de livraison et de facturation, e-mail, téléphone, contenu de la commande — pour traiter, livrer et facturer votre commande, et respecter nos obligations légales et comptables de traçabilité des métaux précieux.",
            "Newsletter : adresse e-mail — pour vous envoyer nos actualités, avec votre consentement (double confirmation).",
            "Navigation : données techniques strictement nécessaires au fonctionnement du site (par exemple le panier).",
          ],
        },
      ],
    },
    {
      title: "3. Bases légales",
      body: [
        "Les traitements reposent, selon le cas, sur l’exécution d’un contrat ou de mesures précontractuelles (commande, rendez-vous, estimation), le respect d’obligations légales strictes applicables aux métaux précieux (registre de police, comptabilité, traçabilité financière), votre consentement (newsletter) ou notre intérêt légitime.",
      ],
    },
    {
      title: "4. Durée de conservation",
      body: [
        {
          list: [
            "Demandes de contact, rendez-vous et estimations : 3 ans à compter du dernier échange.",
            "Commandes, factures et traçabilité des transactions : 10 ans (obligations légales et comptables).",
            "Newsletter : jusqu’à votre désinscription.",
          ],
        },
      ],
    },
    {
      title: "5. Destinataires",
      body: [
        `Vos données sont destinées exclusivement à l’éditeur du site et à ses prestataires strictement nécessaires (hébergement, messagerie, transport sécurisé). Elles ne sont ni vendues ni cédées à des tiers à des fins publicitaires.`,
      ],
    },
    {
      title: "6. Vos droits",
      body: [
        "Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données, ainsi que du droit de retirer votre consentement à tout moment.",
        "Pour exercer ces droits, écrivez à : contacts@maisonjoubert.shop. Vous pouvez également introduire une réclamation auprès de la CNIL (Commission Nationale de l'Informatique et des Libertés — www.cnil.fr).",
      ],
    },
    {
      title: "7. Cookies",
      body: [
        "Le site utilise les traceurs strictement nécessaires à son fonctionnement (mémorisation de votre panier et sécurisation de la session). Tout autre traceur n’est déposé qu’avec votre accord préalable.",
      ],
    },
  ],
};

export const LEGAL_TERMS: LegalDocument = {
  route: "/conditions-de-vente/",
  title: "Conditions de vente",
  intro:
    "Les présentes conditions générales régissent les ventes conclues sur ce site entre l&rsquo;éditeur (voir mentions légales) et toute personne effectuant un achat.",
  sections: [
    {
      title: "1. Vendeur",
      body: [`Les produits sont vendus par la société éditrice du site (voir mentions légales). Contact : contacts@maisonjoubert.shop.`],
    },
    {
      title: "2. Produits",
      body: [
        "Les caractéristiques essentielles de chaque produit (nature, poids, titre, dimensions, référence) sont indiquées sur sa fiche descriptive. Les offres sont valables dans la limite des stocks disponibles.",
      ],
    },
    {
      title: "3. Prix et réservation des cours en temps réel",
      body: [
        "Les prix sont indiqués en euros, toutes taxes comprises le cas échéant, hors frais de livraison. Le prix des métaux précieux varie en temps réel selon les cours du marché.",
        "Les modalités de blocage du cours d'achat sont une confirmation du virement sous 48 heures. Passé ce délai, la commande est automatiquement annulée et le prix doit être réajusté selon le cours actuel du marché.",
      ],
    },
    {
      title: "4. Commande",
      body: [
        "La commande est ferme dès la validation du panier. Un e-mail de confirmation récapitulant la commande, accompagné de la facture au format PDF, est automatiquement adressé au client.",
      ],
    },
    {
      title: "5. Paiement",
      body: ["Le règlement de la commande s'effectue par virement bancaire sous 48 heures. Les coordonnées bancaires et la communication obligatoire sont indiquées dans l'e-mail de confirmation et sur la facture."],
    },
    {
      title: "6. Livraison et transport",
      body: [
        "Les expéditions sont effectuées sous pli scellé et sécurisé, avec assurance ad valorem intégrale couvrant 100 % de la valeur des métaux précieux jusqu'à la remise en main propre au destinataire.",
      ],
    },
    {
      title: "7. Exclusion du droit de rétractation (métaux précieux)",
      body: [
        "Conformément à l’article L. 221-28 du Code de la consommation, le droit de rétractation ne s’applique pas aux contrats portant sur des biens dont le prix dépend de fluctuations des marchés financiers échappant au contrôle du vendeur, ce qui s’applique aux pièces, lingots et métaux précieux d’investissement.",
      ],
    },
    {
      title: "8. Garanties légales et traçabilité",
      body: [
        "Le vendeur est tenu de la garantie légale de conformité et de la garantie contre les vices cachés. Chaque produit en métal précieux bénéficie d'une garantie d'authenticité et d'un titre garanti conformément à la législation sur la garantie des métaux précieux.",
      ],
    },
    {
      title: "9. Données personnelles",
      body: ["Le traitement des données personnelles est décrit dans la politique de confidentialité."],
    },
  ],
};

export const LEGAL_DOCUMENTS = [LEGAL_MENTIONS, LEGAL_PRIVACY, LEGAL_TERMS];
