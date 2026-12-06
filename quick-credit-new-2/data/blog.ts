import type { BlogPost } from "@/lib/types";
import { img } from "@/lib/images";

export const BLOG: BlogPost[] = [
  {
    slug: "credit-conso-ce-qui-change-en-2026",
    title: "Crédit conso : ce qui change pour vous en 2026",
    excerpt:
      "Taux, durées, digitalisation des parcours : tour d'horizon des tendances du crédit à la consommation et de leur impact concret.",
    author: "L'équipe QuickConso",
    date: "14 mars 2026",
    iso: "2026-03-14",
    category: "Conseils",
    image: img("blog-taux.jpg"),
    body: [
      { type: "p", text: "Le crédit à la consommation se transforme : parcours 100 % en ligne, réponses quasi instantanées et conditions de plus en plus lisibles. Pour les emprunteurs, c'est l'occasion de mieux comparer." },
      { type: "p", text: "Quelques points à garder en tête cette année :" },
      { type: "list", items: ["Comparer le TAEG plutôt que le seul taux nominal", "Vérifier l'absence de frais de dossier cachés", "Choisir une durée qui préserve votre reste à vivre", "Privilégier les offres modulables en cas d'imprévu"] },
      { type: "quote", text: "« Un bon crédit, c'est d'abord une mensualité qui tient dans votre budget sur toute la durée. »" },
      { type: "p", text: "Notre conseil : simulez avant tout engagement. En quelques secondes, vous visualisez votre mensualité et le coût total, sans aucune obligation." },
    ],
  },
  {
    slug: "bien-choisir-son-pret-personnel",
    title: "Bien choisir son prêt personnel : le guide",
    excerpt:
      "Montant, durée, mensualité, TAEG : les bons réflexes pour un prêt personnel adapté à votre budget.",
    author: "L'équipe QuickConso",
    date: "28 février 2026",
    iso: "2026-02-28",
    category: "Conseils",
    image: img("pret-personnel.jpg"),
    body: [
      { type: "p", text: "Le prêt personnel est le crédit le plus souple : libre d'utilisation, à mensualités fixes. Encore faut-il le calibrer correctement." },
      { type: "h", text: "Définir le bon montant" },
      { type: "p", text: "Empruntez ce dont vous avez réellement besoin. Un montant trop élevé alourdit inutilement le coût total." },
      { type: "h", text: "Choisir la durée" },
      { type: "p", text: "Une durée courte réduit le coût total mais augmente la mensualité ; une durée longue fait l'inverse. Trouvez l'équilibre qui respecte votre reste à vivre." },
      { type: "h", text: "Regarder le TAEG" },
      { type: "p", text: "Le TAEG intègre tous les frais : c'est l'indicateur à comparer. Simulez pour le connaître avant de vous engager." },
    ],
  },
  {
    slug: "financer-sa-voiture-credit-ou-loa",
    title: "Financer sa voiture : crédit auto ou LOA ?",
    excerpt:
      "Propriété, flexibilité, coût : on compare le crédit auto et la location pour vous aider à décider.",
    author: "L'équipe QuickConso",
    date: "10 février 2026",
    iso: "2026-02-10",
    category: "Conseils",
    image: img("pret-auto.jpg"),
    body: [
      { type: "p", text: "Pour changer de voiture, deux grandes options : le crédit auto, qui vous rend propriétaire, et la location (LOA/LLD), qui mise sur la flexibilité." },
      { type: "list", items: ["Crédit auto : vous êtes propriétaire, vous revendez quand vous voulez", "LOA : loyers mensuels, option d'achat en fin de contrat", "LLD : location pure, sans objectif de propriété"] },
      { type: "p", text: "Si vous roulez beaucoup et comptez garder votre véhicule, le crédit auto est souvent le plus avantageux sur la durée." },
      { type: "quote", text: "« Être propriétaire, c'est aussi la liberté de revendre ou de garder son véhicule sans contrainte de kilométrage. »" },
    ],
  },
  {
    slug: "comprendre-le-taeg",
    title: "Comprendre le TAEG en 2 minutes",
    excerpt:
      "Le TAEG est LE chiffre à comparer pour un crédit. On vous explique simplement ce qu'il contient.",
    author: "L'équipe QuickConso",
    date: "22 janvier 2026",
    iso: "2026-01-22",
    category: "Conseils",
    image: img("blog-taeg.jpg"),
    body: [
      { type: "p", text: "Le TAEG (Taux Annuel Effectif Global) est le pourcentage qui résume le coût réel de votre crédit. C'est l'indicateur officiel pour comparer deux offres." },
      { type: "h", text: "Ce qu'il contient" },
      { type: "list", items: ["Le taux d'intérêt nominal", "Les éventuels frais de dossier", "Le coût de l'assurance si elle est obligatoire", "Les frais annexes liés au crédit"] },
      { type: "p", text: "À mensualité égale, l'offre au TAEG le plus bas est la moins chère. Méfiez-vous d'un taux nominal attractif masquant des frais élevés." },
      { type: "p", text: "Chez QuickConso, le TAEG vous est présenté clairement avant toute signature." },
    ],
  },
  {
    slug: "rachat-de-credits-conso-mode-demploi",
    title: "Rachat de crédits conso : mode d'emploi",
    excerpt:
      "Regrouper ses crédits pour alléger ses mensualités : quand est-ce pertinent et comment ça marche ?",
    author: "L'équipe QuickConso",
    date: "8 janvier 2026",
    iso: "2026-01-08",
    category: "Conseils",
    image: img("rachat-conso.jpg"),
    body: [
      { type: "p", text: "Le rachat de crédits consiste à réunir plusieurs prêts conso en un seul, avec une mensualité unique, souvent plus légère." },
      { type: "p", text: "C'est pertinent si :" },
      { type: "list", items: ["Vos mensualités cumulées pèsent trop lourd", "Vous jonglez avec plusieurs prélèvements", "Vous souhaitez retrouver de la capacité d'épargne"] },
      { type: "p", text: "Le principe : allonger la durée pour lisser les échéances. Le coût total peut augmenter — d'où l'importance d'un bilan transparent avant de se lancer." },
    ],
  },
  {
    slug: "quickconso-lance-la-signature-electronique",
    title: "QuickConso lance la signature 100 % électronique",
    excerpt:
      "Signez votre offre de prêt en quelques clics, où que vous soyez. Un parcours encore plus rapide.",
    author: "L'équipe QuickConso",
    date: "2 décembre 2025",
    iso: "2025-12-02",
    category: "Actualités",
    image: img("blog-budget.jpg"),
    body: [
      { type: "p", text: "Nous franchissons une nouvelle étape : la signature électronique de votre offre de prêt, sécurisée et conforme, directement depuis votre mobile." },
      { type: "p", text: "Concrètement, vous pouvez désormais :" },
      { type: "list", items: ["Simuler votre crédit en 2 minutes", "Compléter votre dossier en ligne", "Transmettre vos pièces justificatives", "Signer votre offre sans imprimer une seule feuille"] },
      { type: "quote", text: "« Notre obsession : rendre le crédit aussi simple qu'un paiement en ligne, tout en restant responsables. »" },
      { type: "p", text: "Un pas de plus vers un crédit vraiment moderne, rapide et sans paperasse." },
    ],
  },
];

export const getPost = (slug: string) => BLOG.find((p) => p.slug === slug);
export const relatedPosts = (slug: string, count = 3) =>
  BLOG.filter((p) => p.slug !== slug).slice(0, count);
