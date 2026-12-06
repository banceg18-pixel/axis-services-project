import type { TeamMember } from "@/lib/types";
import { img } from "@/lib/images";

export const TEAM: TeamMember[] = [
  {
    slug: "camille-laurent",
    name: "Camille Laurent",
    role: "Fondatrice & courtière référente",
    portrait: img("person-camille.jpg"),
    bio: [
      "Camille Laurent a fondé QuickConfort après quinze années passées dans le financement immobilier, d'abord en banque de détail puis comme responsable de clientèle patrimoniale. Elle a créé le cabinet avec une conviction simple : un courtier doit être transparent, pédagogue et entièrement du côté de son client.",
      "Elle pilote aujourd'hui la relation avec les banques partenaires et veille à ce que chaque dossier bénéficie des meilleures conditions négociées. Elle intervient particulièrement sur les projets patrimoniaux et les montages complexes.",
      "Camille aime rappeler qu'un bon financement ne se résume pas à un taux : c'est un équilibre durable entre mensualité, sécurité et projets de vie.",
    ],
  },
  {
    slug: "thomas-mercier",
    name: "Thomas Mercier",
    role: "Courtier en prêt immobilier senior",
    portrait: img("person-thomas.jpg"),
    bio: [
      "Thomas Mercier accompagne les acquéreurs dans le financement de leur résidence principale ou secondaire. Fort de plus de dix ans d'expérience, il maîtrise les rouages de la négociation bancaire et sait valoriser chaque profil, même atypique.",
      "Il apprécie particulièrement les dossiers où la clarté fait la différence : expliquer, rassurer et structurer un financement solide qui tient dans la durée.",
      "Rigoureux et disponible, Thomas suit personnellement ses clients de la première étude jusqu'à la signature chez le notaire.",
    ],
  },
  {
    slug: "sarah-benali",
    name: "Sarah Benali",
    role: "Spécialiste primo-accédants",
    portrait: img("person-sarah.jpg"),
    bio: [
      "Sarah Benali s'est spécialisée dans l'accompagnement des primo-accédants. Elle connaît parfaitement les dispositifs d'aide — prêt à taux zéro, prêts aidés, aides locales — et sait les combiner pour optimiser chaque plan de financement.",
      "Son approche est résolument pédagogique : elle prend le temps d'expliquer chaque étape à des clients qui achètent souvent pour la première fois, afin qu'ils avancent en confiance.",
      "Sarah met un point d'honneur à rendre l'accession à la propriété possible, y compris pour les budgets et les apports plus modestes.",
    ],
  },
  {
    slug: "julien-rousseau",
    name: "Julien Rousseau",
    role: "Courtier investissement locatif",
    portrait: img("person-julien.jpg"),
    bio: [
      "Julien Rousseau conseille les investisseurs, du premier bien locatif à la constitution d'un véritable patrimoine. Il structure les financements en intégrant l'effet de levier, la fiscalité et la rentabilité nette de chaque opération.",
      "Il travaille en lien étroit avec les conseils fiscaux de ses clients pour déterminer le montage le plus pertinent, en nom propre, en SCI ou en LMNP.",
      "Pour Julien, un bon investissement commence par un financement bien pensé : c'est lui qui conditionne la performance sur le long terme.",
    ],
  },
  {
    slug: "aicha-nourry",
    name: "Aïcha Nourry",
    role: "Courtière rachat de crédits",
    portrait: img("person-aicha.jpg"),
    bio: [
      "Aïcha Nourry est spécialisée dans le rachat et le regroupement de crédits. Elle aide ses clients à retrouver de la sérénité budgétaire en réunissant leurs prêts en une mensualité unique et maîtrisée.",
      "Son analyse est toujours transparente : elle ne recommande une opération que lorsqu'elle sert réellement l'intérêt du client, chiffres à l'appui.",
      "Attentive et à l'écoute, Aïcha accompagne des situations parfois délicates avec discrétion et professionnalisme.",
    ],
  },
  {
    slug: "lucas-fontaine",
    name: "Lucas Fontaine",
    role: "Analyste financement & assurance",
    portrait: img("person-lucas.jpg"),
    bio: [
      "Lucas Fontaine analyse les dossiers et optimise les montages, avec une expertise particulière sur l'assurance emprunteur et la renégociation de prêt. Il traque les économies là où elles se trouvent souvent : l'assurance et les conditions annexes.",
      "Il prépare des comparatifs clairs qui permettent à chaque client de décider en connaissance de cause, coût total à l'appui.",
      "Méthodique, Lucas veille à ce que chaque dossier présenté aux banques soit complet, cohérent et valorisant.",
    ],
  },
];

export const getTeamMember = (slug: string) => TEAM.find((m) => m.slug === slug);
export const otherMembers = (slug: string, count = 3) =>
  TEAM.filter((m) => m.slug !== slug).slice(0, count);
