// Réseau de banques partenaires affiché en bandeau défilant (logos).
export type Partner = { name: string; logo: string };

export const PARTNERS: Partner[] = [
  { name: "Crédit Agricole", logo: "/assets/logos/credit-agricole.png" },
  { name: "BNP Paribas", logo: "/assets/logos/bnp-paribas.svg" },
  { name: "Société Générale", logo: "/assets/logos/societe-generale.svg" },
  { name: "Caisse d'Épargne", logo: "/assets/logos/caisse-epargne.webp" },
  { name: "Banque Populaire", logo: "/assets/logos/banque-populaire.webp" },
  { name: "LCL", logo: "/assets/logos/lcl.svg" },
  { name: "La Banque Postale", logo: "/assets/logos/la-banque-postale.svg" },
  { name: "Crédit Mutuel", logo: "/assets/logos/credit-mutuel.png" },
  { name: "HSBC", logo: "/assets/logos/hsbc.svg" },
];
