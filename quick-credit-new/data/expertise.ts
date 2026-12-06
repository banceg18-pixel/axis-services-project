import type { Expertise } from "@/lib/types";
import { img } from "@/lib/images";

// Nos solutions de financement (le type reste "Expertise" pour limiter les
// changements internes ; côté public tout est présenté comme nos solutions).
export const EXPERTISE: Expertise[] = [
  {
    slug: "pret-immobilier",
    title: "Prêt immobilier",
    shortTitle: "Prêt immobilier",
    excerpt:
      "Pour l'achat de votre résidence principale ou secondaire, nous négocions le meilleur taux et des conditions adaptées à votre projet de vie.",
    image: img("sol-pret-immobilier.jpg"),
    sections: [
      {
        heading: "Un financement sur mesure pour votre achat",
        body: [
          "Acheter un bien immobilier est souvent le projet d'une vie. Nous vous accompagnons pour construire un plan de financement solide, aligné avec votre budget et vos objectifs, sans vous noyer sous le jargon bancaire.",
          "Notre rôle est de comparer, négocier et défendre votre dossier auprès de nos banques partenaires afin d'obtenir les meilleures conditions possibles.",
        ],
      },
      {
        heading: "Évaluation de votre capacité d'emprunt",
        body: [
          "Tout commence par une étude claire de votre situation : revenus, charges, apport et taux d'endettement. Vous savez précisément combien vous pouvez emprunter et à quelles conditions.",
          "Cette étape nous permet de cibler les établissements les plus pertinents et d'éviter les refus inutiles.",
        ],
      },
      {
        heading: "Négociation du taux et des conditions",
        body: [
          "Au-delà du taux nominal, nous négocions l'ensemble des paramètres : assurance, garanties, frais de dossier, modularité des échéances et conditions de remboursement anticipé.",
          "Un dixième de point sur la durée totale peut représenter plusieurs milliers d'euros d'économies.",
        ],
      },
      {
        heading: "Montage et suivi du dossier",
        body: [
          "Nous constituons un dossier complet et valorisant, puis nous suivons son avancement jusqu'à l'édition de l'offre de prêt.",
          "Vous gardez un interlocuteur unique, disponible pour répondre à chacune de vos questions.",
        ],
      },
      {
        heading: "Jusqu'à la signature",
        body: [
          "Nous vous accompagnons jusqu'à la signature chez le notaire et restons disponibles pour toute évolution future de votre financement.",
        ],
      },
    ],
  },
  {
    slug: "primo-accedant",
    title: "Premier achat — Primo-accédant",
    shortTitle: "Primo-accédant",
    excerpt:
      "Vous achetez pour la première fois ? Nous vous guidons pas à pas et activons tous les dispositifs d'aide, dont le prêt à taux zéro.",
    image: img("sol-primo-accedant.jpg"),
    sections: [
      {
        heading: "Votre premier achat, en confiance",
        body: [
          "Un premier achat soulève beaucoup de questions : combien puis-je emprunter, quel apport, quelles aides ? Nous vous expliquons tout simplement et sécurisons chaque étape.",
          "Notre objectif : vous permettre de devenir propriétaire dans les meilleures conditions, même avec un apport limité.",
        ],
      },
      {
        heading: "Les aides des primo-accédants",
        body: [
          "Nous identifions les dispositifs auxquels vous êtes éligible : prêt à taux zéro (PTZ), prêt accession, prêts aidés et aides locales.",
          "Bien combinés, ces dispositifs réduisent sensiblement le coût de votre financement.",
        ],
      },
      {
        heading: "Financer avec peu d'apport",
        body: [
          "Un apport modeste n'est pas un obstacle : nous valorisons votre profil et votre capacité d'épargne pour convaincre les banques.",
          "Nous travaillons aussi la structuration du prêt afin de préserver votre reste à vivre.",
        ],
      },
      {
        heading: "Un accompagnement pédagogique",
        body: [
          "Nous prenons le temps de vous expliquer chaque document et chaque décision, pour que vous signiez en toute sérénité.",
        ],
      },
      {
        heading: "De l'offre d'achat à la remise des clés",
        body: [
          "Du compromis de vente à la signature définitive, nous coordonnons les démarches avec le notaire et l'agence pour respecter les délais.",
        ],
      },
    ],
  },
  {
    slug: "investissement-locatif",
    title: "Investissement locatif",
    shortTitle: "Investissement locatif",
    excerpt:
      "Développez votre patrimoine avec un financement optimisé : effet de levier, fiscalité et rentabilité étudiés pour votre projet locatif.",
    image: img("sol-investissement-locatif.jpg"),
    sections: [
      {
        heading: "Financer votre projet locatif",
        body: [
          "L'investissement locatif permet de se constituer un patrimoine en utilisant l'effet de levier du crédit. Encore faut-il structurer le financement intelligemment.",
          "Nous vous aidons à définir le montage le plus pertinent selon votre stratégie : rendement, revente ou transmission.",
        ],
      },
      {
        heading: "Effet de levier et endettement",
        body: [
          "Nous intégrons les loyers attendus dans le calcul de votre capacité d'emprunt afin de maximiser votre pouvoir d'investissement.",
          "Le bon équilibre entre durée, taux et mensualité est décisif pour la rentabilité de l'opération.",
        ],
      },
      {
        heading: "Fiscalité et structuration",
        body: [
          "Selon votre situation, nous orientons vers le régime et la structure adaptés (nom propre, SCI, LMNP) en lien avec votre conseil fiscal.",
          "Le choix de financement influence directement le rendement net de votre investissement.",
        ],
      },
      {
        heading: "Comparaison des offres",
        body: [
          "Nous mettons en concurrence nos banques partenaires pour obtenir les meilleures conditions, y compris sur l'assurance et les garanties.",
        ],
      },
      {
        heading: "Un partenaire pour la durée",
        body: [
          "Que ce soit pour un premier bien ou pour agrandir votre portefeuille, nous restons à vos côtés pour vos projets futurs.",
        ],
      },
    ],
  },
  {
    slug: "rachat-de-credits",
    title: "Rachat & regroupement de crédits",
    shortTitle: "Rachat de crédits",
    excerpt:
      "Regroupez vos crédits en un seul prêt pour alléger vos mensualités, retrouver du reste à vivre et piloter sereinement votre budget.",
    image: img("sol-rachat-credits.jpg"),
    sections: [
      {
        heading: "Simplifier et alléger vos mensualités",
        body: [
          "Le regroupement de crédits consiste à réunir plusieurs prêts (immobilier, consommation, découverts) en un seul, avec une mensualité unique et souvent réduite.",
          "C'est une solution efficace pour retrouver de la souplesse budgétaire et financer un nouveau projet.",
        ],
      },
      {
        heading: "Un bilan complet de votre situation",
        body: [
          "Nous analysons l'ensemble de vos crédits, vos taux et vos échéances pour déterminer si un regroupement est réellement avantageux pour vous.",
          "Notre conseil est transparent : nous vous recommandons une opération uniquement si elle sert votre intérêt.",
        ],
      },
      {
        heading: "Réduire le taux d'endettement",
        body: [
          "En allongeant la durée et en lissant les échéances, le rachat de crédits fait baisser votre taux d'endettement et sécurise votre budget.",
          "Attention : allonger la durée peut augmenter le coût total — nous vous présentons clairement les scénarios.",
        ],
      },
      {
        heading: "Négociation auprès des banques",
        body: [
          "Nous présentons votre dossier aux établissements spécialisés et négocions les meilleures conditions de reprise.",
        ],
      },
      {
        heading: "Un suivi jusqu'au déblocage",
        body: [
          "Nous gérons les formalités de solde de vos anciens crédits et vous accompagnons jusqu'à la mise en place du nouveau prêt.",
        ],
      },
    ],
  },
  {
    slug: "renegociation-pret",
    title: "Renégociation de prêt",
    shortTitle: "Renégociation",
    excerpt:
      "Votre prêt date de quelques années ? Nous étudions son rachat ou sa renégociation pour profiter de conditions plus avantageuses.",
    image: img("sol-renegociation.jpg"),
    sections: [
      {
        heading: "Faire baisser le coût de votre crédit",
        body: [
          "Lorsque les taux évoluent ou que votre situation s'améliore, renégocier votre prêt peut générer des économies importantes sur les intérêts restants.",
          "Nous évaluons gratuitement l'intérêt de l'opération avant toute démarche.",
        ],
      },
      {
        heading: "Renégociation ou rachat ?",
        body: [
          "Deux options existent : renégocier directement avec votre banque, ou faire racheter votre prêt par un autre établissement. Nous comparons les deux pour vous.",
          "Le choix dépend du capital restant dû, de la durée restante et de l'écart de taux.",
        ],
      },
      {
        heading: "Le calcul du gain réel",
        body: [
          "Nous intégrons tous les frais (indemnités de remboursement anticipé, garantie, dossier) pour vous présenter le gain net réellement attendu.",
          "Vous décidez en connaissance de cause, chiffres à l'appui.",
        ],
      },
      {
        heading: "Révision de l'assurance",
        body: [
          "La renégociation est souvent l'occasion de revoir aussi votre assurance emprunteur, autre source d'économies substantielles.",
        ],
      },
      {
        heading: "Une démarche sans stress",
        body: [
          "Nous prenons en charge les échanges avec les banques et vous tenons informé à chaque étape.",
        ],
      },
    ],
  },
  {
    slug: "pret-relais",
    title: "Prêt relais",
    shortTitle: "Prêt relais",
    excerpt:
      "Achetez votre nouveau logement avant d'avoir vendu l'ancien, grâce à un prêt relais structuré pour sécuriser votre transition.",
    image: img("sol-pret-relais.jpg"),
    sections: [
      {
        heading: "Acheter avant d'avoir vendu",
        body: [
          "Le prêt relais vous avance une partie de la valeur de votre bien actuel afin de financer votre nouvel achat sans attendre la vente.",
          "Bien calibré, il évite de passer à côté d'une opportunité ou de devoir reloger temporairement.",
        ],
      },
      {
        heading: "Estimer le montant relais",
        body: [
          "Nous déterminons le montant mobilisable à partir d'une estimation prudente de votre bien, pour limiter le risque en cas de vente plus longue.",
          "La sécurité de votre budget reste notre priorité.",
        ],
      },
      {
        heading: "Articuler relais et prêt principal",
        body: [
          "Nous structurons l'ensemble : prêt relais, prêt amortissable et éventuel différé, afin de maîtriser vos mensualités pendant la transition.",
        ],
      },
      {
        heading: "Anticiper la vente",
        body: [
          "Nous prévoyons les scénarios (vente rapide, délai, prix révisé) pour que vous soyez serein quelle que soit l'issue.",
        ],
      },
      {
        heading: "Un accompagnement rapproché",
        body: [
          "Le prêt relais demande de la réactivité : nous restons disponibles pour ajuster le montage au fil de votre vente.",
        ],
      },
    ],
  },
  {
    slug: "pret-travaux",
    title: "Prêt travaux & rénovation",
    shortTitle: "Prêt travaux",
    excerpt:
      "Rénovez, agrandissez ou améliorez la performance énergétique de votre logement avec un financement adapté et les aides disponibles.",
    image: img("sol-pret-travaux.jpg"),
    sections: [
      {
        heading: "Financer vos travaux",
        body: [
          "Qu'il s'agisse d'une rénovation, d'un agrandissement ou d'une amélioration énergétique, nous trouvons la formule la plus adaptée : intégration au prêt immobilier ou prêt dédié.",
          "Nous optimisons le coût global de votre projet.",
        ],
      },
      {
        heading: "Rénovation énergétique et éco-prêt",
        body: [
          "Pour les travaux d'économie d'énergie, nous mobilisons les dispositifs adaptés, dont l'éco-prêt à taux zéro, pour réduire la facture.",
          "Un logement mieux isolé, c'est aussi une valeur patrimoniale renforcée.",
        ],
      },
      {
        heading: "Intégrer les travaux à l'achat",
        body: [
          "Lors d'un achat avec travaux, nous intégrons l'enveloppe de rénovation au plan de financement global pour une seule mensualité.",
        ],
      },
      {
        heading: "Devis et déblocage des fonds",
        body: [
          "Nous vous aidons à préparer un dossier cohérent (devis, planning) et à organiser le déblocage progressif des fonds selon l'avancement du chantier.",
        ],
      },
      {
        heading: "Un suivi jusqu'à la fin du chantier",
        body: [
          "Nous restons disponibles pour ajuster le financement si le projet évolue.",
        ],
      },
    ],
  },
  {
    slug: "assurance-emprunteur",
    title: "Assurance emprunteur",
    shortTitle: "Assurance emprunteur",
    excerpt:
      "L'assurance peut représenter jusqu'à un tiers du coût de votre crédit. Nous faisons jouer la concurrence pour mieux vous protéger, à meilleur prix.",
    image: img("sol-assurance-emprunteur.jpg"),
    sections: [
      {
        heading: "Un poste d'économies majeur",
        body: [
          "L'assurance emprunteur peut représenter une part importante du coût total de votre prêt. La déléguer à un contrat plus avantageux génère souvent plusieurs milliers d'euros d'économies.",
          "Depuis la loi Lemoine, vous pouvez changer d'assurance à tout moment, sans frais.",
        ],
      },
      {
        heading: "Mieux couvert, pas seulement moins cher",
        body: [
          "Nous comparons les garanties (décès, invalidité, incapacité, perte d'emploi) pour une protection réellement adaptée à votre profil et à votre métier.",
          "Le bon contrat protège votre famille autant que votre budget.",
        ],
      },
      {
        heading: "La délégation d'assurance",
        body: [
          "Nous vous aidons à choisir une assurance externe à votre banque (délégation) tout en respectant l'équivalence des garanties exigée par le prêteur.",
        ],
      },
      {
        heading: "Changer d'assurance en cours de prêt",
        body: [
          "Même si votre prêt est déjà en place, nous étudions le changement de votre assurance pour réduire vos mensualités.",
        ],
      },
      {
        heading: "Des démarches prises en charge",
        body: [
          "Nous gérons la résiliation et la substitution auprès de votre banque pour une transition sans effort.",
        ],
      },
    ],
  },
];

export const getExpertise = (slug: string) => EXPERTISE.find((e) => e.slug === slug);
