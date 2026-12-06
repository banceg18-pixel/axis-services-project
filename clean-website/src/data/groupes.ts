// Groupes de nettoyeurs (démo) utilisés pour simuler l'attribution automatique.
// Remplacé plus tard par les vrais groupes inscrits + le moteur d'attribution.

export type GroupeDemo = {
  id: string;
  nom: string;
  ville: string;
  note: number;
  nbAvis: number;
  membres: number;
  referent: string;
};

export const groupesDemo: GroupeDemo[] = [
  { id: "g1", nom: "Éclat Services", ville: "Paris 15e", note: 4.9, nbAvis: 212, membres: 3, referent: "Amélie D." },
  { id: "g2", nom: "Net & Compagnie", ville: "Boulogne-Billancourt", note: 4.8, nbAvis: 164, membres: 4, referent: "Karim B." },
  { id: "g3", nom: "Les Fées du Logis", ville: "Lyon 6e", note: 4.9, nbAvis: 301, membres: 3, referent: "Sophie M." },
  { id: "g4", nom: "Propreté Express", ville: "Nanterre", note: 4.7, nbAvis: 98, membres: 3, referent: "Thomas L." },
];

export function groupeAleatoire(): GroupeDemo {
  return groupesDemo[Math.floor(Math.random() * groupesDemo.length)];
}
