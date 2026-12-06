import type { Stat, Step } from "@/lib/types";

export const STATS: Stat[] = [
  { value: 15, suffix: " ans", label: "D'expérience en financement" },
  { value: 5000, suffix: "+", label: "Projets financés" },
  { value: 98, suffix: "%", label: "Clients satisfaits" },
];

// Parcours de financement (page d'accueil)
export const PROCESS: Step[] = [
  {
    num: "01",
    title: "Analyse de votre projet",
    body: "Nous étudions votre situation, votre capacité d'emprunt et vos objectifs lors d'un premier échange gratuit et sans engagement.",
  },
  {
    num: "02",
    title: "Recherche & négociation",
    body: "Nous comparons les offres de nos banques partenaires et négocions pour vous le meilleur taux et les meilleures conditions.",
  },
  {
    num: "03",
    title: "Montage du dossier",
    body: "Nous constituons et optimisons votre dossier de financement afin de maximiser vos chances d'obtenir un accord rapide.",
  },
  {
    num: "04",
    title: "Accord & signature",
    body: "Nous vous accompagnons jusqu'à l'édition de l'offre de prêt et la signature chez le notaire, en toute sérénité.",
  },
];

// Nos valeurs (page À propos)
export const VALUES: Step[] = [
  {
    num: "01",
    title: "Transparence",
    body: "Des explications claires sur les taux, les frais et les conditions. Vous savez toujours où vous en êtes et ce que vous signez.",
  },
  {
    num: "02",
    title: "Indépendance",
    body: "Courtier indépendant, nous travaillons avec un large réseau de banques et défendons uniquement votre intérêt.",
  },
  {
    num: "03",
    title: "Réactivité",
    body: "Une réponse rapide à chaque étape et un interlocuteur dédié qui suit votre dossier du début à la fin.",
  },
  {
    num: "04",
    title: "Accompagnement",
    body: "De l'étude de faisabilité à la signature, nous restons à vos côtés pour un parcours sans mauvaise surprise.",
  },
];
