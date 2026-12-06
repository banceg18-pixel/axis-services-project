// "Les mains de la maison" (/about). Names to be supplied by the bakery — roles only for now (docs/DECISIONS.md).
export const team = [
  { name: "Le chef boulanger", role: "Pains & viennoiseries", image: "team/chef-boulanger", delay: 0 },
  { name: "La cheffe pâtissière", role: "Pâtisseries & entremets", image: "team/cheffe-patissiere", delay: 0.2 },
  { name: "Le tourier", role: "Feuilletage & tourage", image: "team/tourier", delay: 0 },
  { name: "La responsable boutique", role: "Accueil & conseil", image: "team/responsable-boutique", delay: 0.2 },
] as const;
