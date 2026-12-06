// Catalogue des prestations, options et paramètres de tarification (France, EUR).
// La tarification sert à produire un DEVIS ESTIMATIF ("au cas par cas") ajustable.

export type Prestation = {
  id: string;
  nom: string;
  description: string;
  tarifM2: number; // € par m²
  minimum: number; // montant plancher en €
  minutesParM2: number; // pour estimer la durée (et le planning)
};

export type OptionPrestation = {
  id: string;
  nom: string;
  description: string;
  prix: number; // forfait en €
};

export type TypeBien = {
  id: string;
  nom: string;
  coef: number; // multiplicateur appliqué au prix de base
};

export type Frequence = {
  id: string;
  nom: string;
  remise: number; // 0 = ponctuel
  badge: string;
};

export const prestations: Prestation[] = [
  {
    id: "menage-regulier",
    nom: "Ménage régulier",
    description: "Entretien courant : cuisine, salle de bain, sols, dépoussiérage, poubelles.",
    tarifM2: 0.75,
    minimum: 39,
    minutesParM2: 2.2,
  },
  {
    id: "grand-menage",
    nom: "Grand ménage",
    description: "Nettoyage en profondeur : intérieur des placards, plinthes, recoins, détartrage.",
    tarifM2: 1.25,
    minimum: 79,
    minutesParM2: 3.5,
  },
  {
    id: "vitres",
    nom: "Nettoyage de vitres",
    description: "Vitres intérieures et extérieures accessibles, cadres et rebords, finition sans trace.",
    tarifM2: 0.9,
    minimum: 49,
    minutesParM2: 1.8,
  },
  {
    id: "fin-de-bail",
    nom: "Fin de bail / état des lieux",
    description: "Nettoyage complet d'un logement vide, prêt pour la remise des clés.",
    tarifM2: 1.6,
    minimum: 99,
    minutesParM2: 4,
  },
  {
    id: "apres-travaux",
    nom: "Après travaux",
    description: "Élimination des poussières de chantier sur toutes les surfaces et les sols.",
    tarifM2: 1.8,
    minimum: 119,
    minutesParM2: 4.5,
  },
  {
    id: "location-courte-duree",
    nom: "Location courte durée",
    description: "Remise en état entre deux voyageurs : linge, poubelles, réassort, présentation.",
    tarifM2: 1.0,
    minimum: 59,
    minutesParM2: 2.6,
  },
];

export const optionsPrestation: OptionPrestation[] = [
  { id: "frigo", nom: "Intérieur du réfrigérateur", description: "Vidage, nettoyage des clayettes et des joints.", prix: 20 },
  { id: "four", nom: "Intérieur du four", description: "Dégraissage des grilles et de la vitre.", prix: 18 },
  { id: "repassage", nom: "Repassage / linge", description: "Une machine lavée et pliée, ou repassage.", prix: 25 },
  { id: "balcon", nom: "Balcon / terrasse", description: "Balayage et nettoyage des surfaces extérieures.", prix: 22 },
  { id: "poils-animaux", nom: "Poils d'animaux", description: "Traitement renforcé des poils tenaces.", prix: 24 },
  { id: "desinfection", nom: "Désinfection renforcée", description: "Produits virucides sur les points de contact.", prix: 19 },
];

export const typesBien: TypeBien[] = [
  { id: "appartement", nom: "Appartement", coef: 1 },
  { id: "maison", nom: "Maison", coef: 1.1 },
  { id: "pavillon", nom: "Pavillon", coef: 1.12 },
  { id: "studio", nom: "Studio", coef: 0.95 },
  { id: "bureau", nom: "Bureau / local", coef: 1.15 },
];

export const frequences: Frequence[] = [
  { id: "ponctuel", nom: "Ponctuel", remise: 0, badge: "" },
  { id: "mensuel", nom: "Mensuel", remise: 0.1, badge: "-10 %" },
  { id: "bimensuel", nom: "Toutes les 2 semaines", remise: 0.15, badge: "-15 %" },
  { id: "hebdomadaire", nom: "Hebdomadaire", remise: 0.2, badge: "-20 %" },
];

export const prestationById = (id: string) => prestations.find((p) => p.id === id);
export const typeBienById = (id: string) => typesBien.find((t) => t.id === id);
export const frequenceById = (id: string) => frequences.find((f) => f.id === id);
export const optionById = (id: string) => optionsPrestation.find((o) => o.id === id);
