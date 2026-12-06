import type { Stat, Step } from "@/lib/types";

// 3 chiffres clés uniquement
export const STATS: Stat[] = [
  { value: 120000, suffix: "+", label: "Clients financés" },
  { value: 2, suffix: " min", label: "Pour simuler" },
  { value: 100, suffix: "%", label: "En ligne" },
];

export const STEPS: Step[] = [
  {
    num: "01",
    title: "Simulez votre crédit",
    body: "Choisissez votre montant et votre durée. Votre mensualité s'affiche en temps réel, sans engagement.",
  },
  {
    num: "02",
    title: "Complétez votre dossier",
    body: "Un parcours 100 % en ligne, guidé étape par étape. Quelques minutes suffisent, depuis votre canapé.",
  },
  {
    num: "03",
    title: "Recevez une réponse",
    body: "Réponse de principe immédiate, puis déblocage des fonds dès votre dossier validé.",
  },
];

export type Feature = { icon: string; title: string; body: string };

export const FEATURES: Feature[] = [
  {
    icon: "bolt",
    title: "100 % en ligne",
    body: "Simulez, déposez votre dossier et suivez son avancement depuis votre mobile, à tout moment.",
  },
  {
    icon: "clock",
    title: "Réponse rapide",
    body: "Une réponse de principe immédiate et un déblocage des fonds en quelques jours.",
  },
  {
    icon: "shield",
    title: "Sans frais cachés",
    body: "Des conditions claires, un TAEG affiché, aucun frais de dossier surprise.",
  },
  {
    icon: "sliders",
    title: "Modulable",
    body: "Ajustez, reportez ou soldez vos échéances selon vos imprévus, en toute souplesse.",
  },
];
