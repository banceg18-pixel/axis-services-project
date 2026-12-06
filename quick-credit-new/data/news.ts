import type { NewsPost } from "@/lib/types";
import { img } from "@/lib/images";

export const NEWS: NewsPost[] = [
  {
    slug: "taux-immobiliers-tendances-2026",
    title: "Taux immobiliers : les tendances à suivre en 2026",
    excerpt:
      "Après deux années de hausse, le marché du crédit immobilier se stabilise. Décryptage des tendances et de ce que cela change pour votre projet.",
    author: "Camille Laurent",
    date: "12 mars 2026",
    iso: "2026-03-12",
    category: "Conseils",
    image: img("news-taux.jpg"),
    body: [
      { type: "p", text: "Après une période marquée par la remontée rapide des taux, le marché du crédit immobilier retrouve progressivement de la lisibilité. Pour les emprunteurs, c'est une bonne nouvelle : les banques recommencent à se livrer concurrence pour attirer les meilleurs profils." },
      { type: "p", text: "Dans ce contexte, l'écart entre une offre négociée et une offre standard peut représenter plusieurs milliers d'euros sur la durée du prêt. D'où l'intérêt de comparer." },
      { type: "p", text: "Les principaux leviers à surveiller cette année :" },
      { type: "list", items: ["L'évolution des taux directeurs et leur répercussion sur les barèmes bancaires", "Le retour de la concurrence entre établissements", "L'importance renforcée de l'apport et du reste à vivre", "Les marges de négociation sur l'assurance emprunteur"] },
      { type: "quote", text: "« Un bon dossier, bien présenté au bon moment et au bon établissement, reste la clé d'un financement avantageux », rappelle Camille Laurent, fondatrice de QuickConfort." },
      { type: "p", text: "Notre conseil : faites étudier votre capacité d'emprunt avant même de signer un compromis. Vous négocierez en position de force et éviterez les mauvaises surprises." },
    ],
  },
  {
    slug: "reussir-son-premier-achat-immobilier",
    title: "Réussir son premier achat immobilier : le guide primo-accédant",
    excerpt:
      "Apport, aides, capacité d'emprunt : les étapes essentielles pour acheter votre premier logement en toute sérénité.",
    author: "Sarah Benali",
    date: "28 février 2026",
    iso: "2026-02-28",
    category: "Conseils",
    image: img("sol-primo-accedant.jpg"),
    body: [
      { type: "p", text: "Devenir propriétaire pour la première fois est une étape enthousiasmante, mais elle soulève de nombreuses questions. Une bonne préparation fait toute la différence." },
      { type: "h", text: "Évaluer sa capacité d'emprunt" },
      { type: "p", text: "Avant de visiter, il est essentiel de connaître le montant que vous pouvez emprunter. Il dépend de vos revenus, de vos charges et de votre apport, dans la limite d'un taux d'endettement raisonnable." },
      { type: "h", text: "Mobiliser les aides disponibles" },
      { type: "p", text: "Les primo-accédants peuvent bénéficier de dispositifs avantageux :" },
      { type: "list", items: ["Le prêt à taux zéro (PTZ) sous conditions de ressources", "Les prêts aidés et prêts accession", "Les aides proposées par certaines collectivités locales"] },
      { type: "h", text: "Soigner son dossier" },
      { type: "p", text: "Un dossier clair et bien présenté rassure les banques. Stabilité professionnelle, gestion saine des comptes et capacité d'épargne régulière sont des atouts déterminants." },
      { type: "p", text: "Se faire accompagner par un courtier permet de valoriser votre profil et d'obtenir des conditions que vous n'auriez pas forcément décrochées seul." },
    ],
  },
  {
    slug: "investissement-locatif-financer-son-projet",
    title: "Investissement locatif : comment financer son projet",
    excerpt:
      "Effet de levier, intégration des loyers, choix de la structure : les clés d'un financement locatif rentable.",
    author: "Julien Rousseau",
    date: "10 février 2026",
    iso: "2026-02-10",
    category: "Conseils",
    image: img("sol-investissement-locatif.jpg"),
    body: [
      { type: "p", text: "L'investissement locatif est l'un des moyens les plus accessibles de se constituer un patrimoine, grâce à l'effet de levier du crédit. Le financement en est la pierre angulaire." },
      { type: "p", text: "Les banques intègrent une partie des loyers attendus dans le calcul de votre capacité d'emprunt, ce qui augmente votre pouvoir d'investissement." },
      { type: "p", text: "Les points à travailler pour un financement optimisé :" },
      { type: "list", items: ["La durée du prêt, qui influence directement le cash-flow", "Le niveau d'apport à mobiliser (ou non)", "La structure juridique : nom propre, SCI ou LMNP", "L'assurance et les garanties associées au prêt"] },
      { type: "quote", text: "« La rentabilité d'un investissement locatif se joue en grande partie au moment du financement », souligne Julien Rousseau." },
      { type: "p", text: "Chaque projet est différent : nous construisons avec vous le montage le plus adapté à votre stratégie et à votre horizon de placement." },
    ],
  },
  {
    slug: "rachat-de-credits-quand-y-penser",
    title: "Rachat de crédits : quand et pourquoi y penser",
    excerpt:
      "Alléger ses mensualités, financer un nouveau projet ou retrouver du reste à vivre : le rachat de crédits en pratique.",
    author: "Aïcha Nourry",
    date: "22 janvier 2026",
    iso: "2026-01-22",
    category: "Conseils",
    image: img("sol-rachat-credits.jpg"),
    body: [
      { type: "p", text: "Le rachat, ou regroupement de crédits, consiste à réunir plusieurs prêts en un seul. L'objectif : une mensualité unique, souvent plus faible, et un budget plus facile à piloter." },
      { type: "p", text: "Cette solution peut être pertinente dans plusieurs situations :" },
      { type: "list", items: ["Des mensualités cumulées trop lourdes par rapport aux revenus", "Un taux d'endettement qui empêche un nouveau projet", "Le souhait de financer des travaux ou un achat sans multiplier les crédits", "Un changement de situation (naissance, baisse de revenus, séparation)"] },
      { type: "p", text: "Le principe : allonger la durée pour lisser les échéances. Il faut toutefois rester attentif au coût total, qui peut augmenter si la durée s'allonge trop." },
      { type: "quote", text: "« Nous ne recommandons un rachat que lorsqu'il améliore réellement la situation du client », insiste Aïcha Nourry." },
      { type: "p", text: "Un bilan gratuit permet de savoir, chiffres à l'appui, si l'opération est avantageuse pour vous." },
    ],
  },
  {
    slug: "assurance-emprunteur-faire-jouer-la-concurrence",
    title: "Assurance emprunteur : faire jouer la concurrence",
    excerpt:
      "Depuis la loi Lemoine, changer d'assurance de prêt est possible à tout moment. Un levier d'économies trop souvent négligé.",
    author: "Lucas Fontaine",
    date: "8 janvier 2026",
    iso: "2026-01-08",
    category: "Conseils",
    image: img("sol-assurance-emprunteur.jpg"),
    body: [
      { type: "p", text: "L'assurance emprunteur peut représenter jusqu'à un tiers du coût total d'un crédit immobilier. Pourtant, beaucoup d'emprunteurs conservent le contrat proposé par défaut par leur banque." },
      { type: "p", text: "La loi Lemoine a changé la donne : vous pouvez désormais résilier et changer d'assurance de prêt à tout moment, sans frais ni pénalité." },
      { type: "h", text: "Mieux couvert, et moins cher" },
      { type: "p", text: "La délégation d'assurance permet souvent de réduire le coût tout en améliorant les garanties, à condition de respecter l'équivalence exigée par la banque." },
      { type: "h", text: "Des économies concrètes" },
      { type: "p", text: "Sur un prêt de longue durée, changer d'assurance peut représenter plusieurs milliers d'euros d'économies, en particulier pour les profils jeunes et non-fumeurs." },
      { type: "p", text: "Nous comparons les contrats et prenons en charge les démarches de substitution auprès de votre banque." },
    ],
  },
  {
    slug: "comprendre-le-taux-d-endettement",
    title: "Comprendre le taux d'endettement et le reste à vivre",
    excerpt:
      "Deux notions clés que les banques examinent de près. On vous explique comment elles sont calculées et pourquoi elles comptent.",
    author: "Thomas Mercier",
    date: "15 décembre 2025",
    iso: "2025-12-15",
    category: "Conseils",
    image: img("news-endettement.jpg"),
    body: [
      { type: "p", text: "Pour accorder un prêt, les banques s'appuient sur deux indicateurs complémentaires : le taux d'endettement et le reste à vivre. Les comprendre vous aide à préparer un dossier solide." },
      { type: "h", text: "Le taux d'endettement" },
      { type: "p", text: "Il correspond à la part de vos revenus consacrée au remboursement de vos crédits. Il est généralement recommandé de ne pas dépasser un tiers des revenus, assurance comprise." },
      { type: "h", text: "Le reste à vivre" },
      { type: "p", text: "C'est la somme dont vous disposez une fois vos charges et mensualités payées. Les banques s'assurent qu'il reste suffisant pour vivre confortablement, en tenant compte de la composition du foyer." },
      { type: "p", text: "Pour renforcer votre dossier, vous pouvez :" },
      { type: "list", items: ["Augmenter votre apport", "Réduire ou regrouper vos crédits en cours", "Allonger la durée pour baisser la mensualité", "Optimiser le coût de l'assurance emprunteur"] },
      { type: "p", text: "Un courtier vous aide à présenter ces éléments sous leur meilleur jour auprès des banques." },
    ],
  },
  {
    slug: "quickconfort-ouvre-une-nouvelle-agence-a-lyon",
    title: "QuickConfort ouvre une nouvelle agence à Lyon",
    excerpt:
      "Pour accompagner toujours plus de clients, QuickConfort renforce sa présence régionale avec une nouvelle agence lyonnaise.",
    author: "L'équipe QuickConfort",
    date: "2 décembre 2025",
    iso: "2025-12-02",
    category: "Actualités",
    image: img("news-agence.jpg"),
    body: [
      { type: "p", text: "Face à une demande croissante, QuickConfort poursuit son développement et ouvre une nouvelle agence au cœur de Lyon, afin d'être au plus près de ses clients de la région Auvergne-Rhône-Alpes." },
      { type: "p", text: "Cette implantation s'accompagne du renforcement de nos équipes de conseillers, pour continuer à offrir un accompagnement personnalisé et réactif." },
      { type: "p", text: "La nouvelle agence proposera les mêmes services que l'ensemble de notre réseau :" },
      { type: "list", items: ["Étude de financement gratuite et sans engagement", "Négociation auprès de nos banques partenaires", "Accompagnement de A à Z jusqu'à la signature", "Conseil en assurance emprunteur"] },
      { type: "quote", text: "« Être proche de nos clients, c'est pouvoir les accompagner vraiment, dans la durée », explique Camille Laurent." },
      { type: "p", text: "Que vous soyez à Paris, à Lyon ou ailleurs, nos conseillers restent joignables par téléphone et en visioconférence pour étudier votre projet." },
    ],
  },
];

export const getNews = (slug: string) => NEWS.find((n) => n.slug === slug);
export const relatedNews = (slug: string, count = 3) =>
  NEWS.filter((n) => n.slug !== slug && n.category === (getNews(slug)?.category ?? "Conseils"))
    .concat(NEWS.filter((n) => n.slug !== slug))
    .filter((v, i, a) => a.findIndex((x) => x.slug === v.slug) === i)
    .slice(0, count);
