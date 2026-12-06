import type { Pret } from "@/lib/types";
import { img } from "@/lib/images";

export const PRETS: Pret[] = [
  {
    slug: "pret-personnel",
    title: "Prêt personnel",
    short: "Prêt personnel",
    tagline: "Tous vos projets, sans justificatif d'utilisation",
    excerpt:
      "Un crédit libre pour financer ce qui compte pour vous, sans avoir à justifier vos dépenses. Mensualités fixes, zéro surprise.",
    icon: "bolt",
    image: img("pret-personnel.jpg"),
    amountRange: "1 000 € à 75 000 €",
    sections: [
      {
        heading: "La liberté de financer ce que vous voulez",
        body: [
          "Le prêt personnel vous permet d'emprunter une somme fixe, remboursée par mensualités constantes, sans avoir à préciser l'usage des fonds.",
          "C'est la solution la plus souple pour concrétiser un projet rapidement, tout en gardant une visibilité totale sur votre budget.",
        ],
      },
      {
        heading: "Des mensualités fixes et claires",
        body: [
          "Taux fixe, mensualité fixe, durée connue à l'avance : vous savez dès le départ combien vous remboursez chaque mois et jusqu'à quand.",
          "Le TAEG vous est communiqué avant toute signature, en toute transparence.",
        ],
      },
      {
        heading: "Une demande 100 % en ligne",
        body: [
          "Simulez, déposez votre dossier et transmettez vos pièces justificatives directement depuis votre mobile.",
          "Vous obtenez une réponse de principe immédiate.",
        ],
      },
      {
        heading: "Un remboursement souple",
        body: [
          "Report d'échéance, remboursement anticipé, modulation : adaptez votre crédit à votre vie, sans paperasse.",
        ],
      },
    ],
  },
  {
    slug: "pret-auto",
    title: "Prêt auto & moto",
    short: "Prêt auto",
    tagline: "Neuve, d'occasion ou électrique : roulez vite",
    excerpt:
      "Financez votre véhicule au meilleur taux, qu'il soit neuf, d'occasion ou électrique. Une réponse rapide pour ne pas laisser filer la bonne affaire.",
    icon: "car",
    image: img("pret-auto.jpg"),
    amountRange: "3 000 € à 75 000 €",
    sections: [
      {
        heading: "Le financement de votre prochain véhicule",
        body: [
          "Voiture neuve ou d'occasion, moto, scooter ou véhicule électrique : nous finançons votre mobilité avec un crédit adapté à votre budget.",
          "Un taux compétitif et une réponse rapide pour saisir la bonne occasion.",
        ],
      },
      {
        heading: "Neuf, occasion, électrique",
        body: [
          "Chaque projet a ses spécificités. Nous proposons des durées et des montants adaptés au type de véhicule et à son usage.",
          "Le véhicule électrique peut bénéficier de conditions avantageuses.",
        ],
      },
      {
        heading: "Une réponse pour aller vite",
        body: [
          "Chez un concessionnaire ou entre particuliers, la rapidité fait souvent la différence. Obtenez une réponse de principe immédiate.",
        ],
      },
      {
        heading: "Vous restez propriétaire",
        body: [
          "Contrairement à une location, le véhicule vous appartient dès l'achat. Vous en disposez librement.",
        ],
      },
    ],
  },
  {
    slug: "pret-travaux",
    title: "Prêt travaux",
    short: "Prêt travaux",
    tagline: "Rénovez, aménagez, économisez l'énergie",
    excerpt:
      "Rénovation, aménagement, décoration ou travaux d'économie d'énergie : donnez une nouvelle vie à votre logement sans toucher à votre épargne.",
    icon: "tools",
    image: img("pret-travaux.jpg"),
    amountRange: "1 500 € à 75 000 €",
    sections: [
      {
        heading: "Vos travaux, financés sereinement",
        body: [
          "Cuisine, salle de bains, extension, isolation ou simple rafraîchissement : le prêt travaux finance vos projets sans entamer votre épargne.",
          "Des mensualités fixes pour avancer l'esprit tranquille.",
        ],
      },
      {
        heading: "Rénovation énergétique",
        body: [
          "Isolation, chauffage, menuiseries : les travaux d'économie d'énergie valorisent votre logement et allègent vos factures.",
          "Un investissement rentable sur la durée.",
        ],
      },
      {
        heading: "Sans justificatif lourd",
        body: [
          "Un parcours simple : vous décrivez votre projet, nous finançons. Pas de montagne de documents à fournir.",
        ],
      },
      {
        heading: "Adapté à votre chantier",
        body: [
          "Du petit aménagement à la grosse rénovation, nous ajustons le montant et la durée à l'ampleur de vos travaux.",
        ],
      },
    ],
  },
  {
    slug: "pret-projets",
    title: "Prêt projets",
    short: "Prêt projets",
    tagline: "Mariage, voyage, études… réalisez vos envies",
    excerpt:
      "Un mariage, un grand voyage, des études ou un événement unique : financez les moments qui comptent et profitez-en pleinement.",
    icon: "spark",
    image: img("pret-projets.jpg"),
    amountRange: "1 000 € à 50 000 €",
    sections: [
      {
        heading: "Financez les moments qui comptent",
        body: [
          "Certains projets ne se répètent pas. Le prêt projets vous aide à les vivre pleinement, sans attendre d'avoir tout économisé.",
          "Vous étalez la dépense sereinement sur la durée de votre choix.",
        ],
      },
      {
        heading: "Mariage, voyage, études",
        body: [
          "Un événement familial, le voyage d'une vie, une formation qui change tout : vous décidez, nous finançons.",
          "Sans justificatif d'utilisation.",
        ],
      },
      {
        heading: "Un budget maîtrisé",
        body: [
          "Mensualités fixes connues à l'avance : vous profitez de votre projet sans stress budgétaire.",
        ],
      },
      {
        heading: "Simple et rapide",
        body: [
          "Simulez votre projet et obtenez une réponse de principe immédiate, 100 % en ligne.",
        ],
      },
    ],
  },
  {
    slug: "rachat-credits-conso",
    title: "Rachat de crédits conso",
    short: "Rachat de crédits",
    tagline: "Une seule mensualité, un budget allégé",
    excerpt:
      "Regroupez vos crédits à la consommation en un seul prêt pour réduire vos mensualités et retrouver de la sérénité au quotidien.",
    icon: "refresh",
    image: img("rachat-conso.jpg"),
    amountRange: "Jusqu'à 100 000 €",
    sections: [
      {
        heading: "Simplifiez votre budget",
        body: [
          "Plusieurs crédits, plusieurs prélèvements, plusieurs dates ? Le rachat regroupe le tout en une mensualité unique, souvent plus légère.",
          "Vous y voyez clair et respirez mieux.",
        ],
      },
      {
        heading: "Réduisez vos mensualités",
        body: [
          "En lissant la durée, le rachat de crédits fait baisser votre mensualité globale et votre taux d'endettement.",
          "Attention : allonger la durée peut augmenter le coût total — nous vous présentons les scénarios clairement.",
        ],
      },
      {
        heading: "Un bilan transparent",
        body: [
          "Nous analysons vos crédits en cours et ne vous recommandons un rachat que s'il améliore réellement votre situation.",
        ],
      },
      {
        heading: "Un nouveau départ",
        body: [
          "Retrouvez une capacité d'épargne et, si besoin, intégrez une trésorerie supplémentaire pour un nouveau projet.",
        ],
      },
    ],
  },
  {
    slug: "pret-tresorerie",
    title: "Prêt trésorerie",
    short: "Prêt trésorerie",
    tagline: "Un coup dur ? Reprenez de l'avance",
    excerpt:
      "Une dépense imprévue, un décalage de budget : le prêt trésorerie vous apporte le coup de pouce dont vous avez besoin, rapidement.",
    icon: "wallet",
    image: img("pret-tresorerie.jpg"),
    amountRange: "500 € à 30 000 €",
    sections: [
      {
        heading: "Un coup de pouce quand il faut",
        body: [
          "Réparation, frais de santé, dépense imprévue : la trésorerie peut manquer au mauvais moment. Le prêt trésorerie vous redonne de l'air.",
          "Un montant adapté, un remboursement maîtrisé.",
        ],
      },
      {
        heading: "Rapide et sans stress",
        body: [
          "Un parcours simplifié pour obtenir une réponse rapidement et faire face sans attendre.",
        ],
      },
      {
        heading: "Un remboursement à votre rythme",
        body: [
          "Vous choisissez une durée qui préserve votre budget mensuel.",
        ],
      },
      {
        heading: "En toute responsabilité",
        body: [
          "Nous vérifions votre capacité de remboursement pour vous proposer un montant soutenable. Un crédit vous engage et doit être remboursé.",
        ],
      },
    ],
  },
];

export const getPret = (slug: string) => PRETS.find((p) => p.slug === slug);
