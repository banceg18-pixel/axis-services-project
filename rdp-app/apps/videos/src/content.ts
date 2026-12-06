import type { City } from "./kit/WorldMap";

// Texts and figures of the videos, passed as props (docs/RDPFLEX_SPEC.md §10):
// an English version or a new price is a props change, not a redesign.
// Prices are illustrative and match the example catalog; scripts/render-all.mjs
// replaces the city list with the active cities of the database when it can.

export const CITIES: City[] = [
  { name: "Paris", lat: 48.8566, lng: 2.3522 },
  { name: "Gravelines", lat: 50.9865, lng: 2.1281 },
  { name: "Francfort", lat: 50.1109, lng: 8.6821 },
  { name: "Nuremberg", lat: 49.4521, lng: 11.0767 },
  { name: "Amsterdam", lat: 52.3676, lng: 4.9041 },
  { name: "Londres", lat: 51.5072, lng: -0.1276 },
  { name: "Varsovie", lat: 52.2297, lng: 21.0122 },
  { name: "New York", lat: 40.7128, lng: -74.006 },
  { name: "Dallas", lat: 32.7767, lng: -96.797 },
  { name: "Los Angeles", lat: 34.0522, lng: -118.2437 },
  { name: "Toronto", lat: 43.6532, lng: -79.3832 },
  { name: "São Paulo", lat: -23.5505, lng: -46.6333 },
  { name: "Johannesburg", lat: -26.2041, lng: 28.0473 },
  { name: "Bombay", lat: 19.076, lng: 72.8777 },
  { name: "Singapour", lat: 1.3521, lng: 103.8198 },
  { name: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { name: "Sydney", lat: -33.8688, lng: 151.2093 },
];

export const heroDefaults = {
  headline: "Votre RDP Windows, prêt en quelques minutes",
  city: "Paris",
  offer: "Offre Basique",
  resources: ["4 vCPU", "8 Go de mémoire", "75 Go de stockage", "Windows Server 2022"],
  duration: "30 jours",
  price: "117,99 €",
  ip: "203.0.113.10",
  username: "Administrator",
  captions: ["Choisir la ville", "Configurer", "Payer", "Se connecter"],
  emailTitle: "Votre RDP est prêt",
  paid: "Paiement confirmé",
  cities: CITIES,
};

export const processDefaults = {
  headline: "Quatre étapes, quelques minutes",
  steps: ["Choisir", "Ville et durée", "Payer", "Se connecter"],
  offers: [
    { name: "Basique", detail: "4 vCPU · 8 Go · 75 Go", price: "dès 22,99 €" },
    { name: "Standard", detail: "6 vCPU · 16 Go · 160 Go", price: "dès 39,99 €" },
    { name: "Premium", detail: "8 vCPU · 32 Go · 320 Go", price: "dès 69,99 €" },
  ],
  cities: ["Paris", "Francfort", "Londres", "New York"],
  durations: [
    { label: "7 jours", price: "27,99 €" },
    { label: "30 jours", price: "117,99 €" },
    { label: "90 jours", price: "353,99 €" },
  ],
  price: "117,99 €",
  ip: "203.0.113.10",
};

export const configuratorDefaults = {
  headline: "Composez votre configuration",
  labels: { cpu: "Processeurs", ram: "Mémoire", disk: "Stockage", total: "Prix pour 30 jours" },
  states: [
    { vcpu: 2, ram: 4, disk: 80, price: "64,99 €" },
    { vcpu: 4, ram: 8, disk: 160, price: "117,99 €" },
    { vcpu: 6, ram: 16, disk: 320, price: "199,99 €" },
    { vcpu: 8, ram: 32, disk: 640, price: "349,99 €" },
  ],
  max: { vcpu: 8, ram: 32, disk: 640 },
};

export const locationsDefaults = {
  headline: "Une ville proche de vous",
  countLabel: "villes disponibles",
  cities: CITIES,
};

export const guideWindowsDefaults = {
  headline: "Se connecter depuis Windows",
  dialogTitle: "Connexion Bureau à distance",
  computerLabel: "Ordinateur",
  connect: "Connexion",
  credentialsTitle: "Entrez vos informations d'identification",
  userLabel: "Identifiant",
  passwordLabel: "Mot de passe",
  ok: "OK",
  certificate: "Faire confiance à ce serveur ?",
  yes: "Oui",
  ip: "203.0.113.10",
  username: "Administrator",
  captions: ["Ouvrez Connexion Bureau à distance", "Saisissez l'adresse IP", "Entrez vos identifiants", "Vous êtes connecté"],
};

export const guideMobileDefaults = {
  headline: "Se connecter depuis un Mac, un iPhone ou Android",
  appName: "Windows App",
  addPc: "Ajouter un PC",
  pcName: "Nom du PC ou adresse IP",
  save: "Ajouter",
  userLabel: "Identifiant",
  passwordLabel: "Mot de passe",
  connect: "Se connecter",
  ip: "203.0.113.10",
  username: "Administrator",
  captions: ["Installez Windows App", "Ajoutez un PC avec l'adresse IP", "Entrez vos identifiants", "Vous êtes connecté"],
};

export const spaceDefaults = {
  headline: "Votre espace, vos RDP",
  rdpName: "MON-RDP",
  city: "Paris",
  active: "Actif",
  expiresIn: ["Expire dans 3 j 4 h", "Expire dans 3 j 3 h"],
  reminderTitle: "Votre RDP expire dans 3 jours",
  reminderBody: "Renouvelez pour garder votre serveur et vos données.",
  renew: "Renouveler",
  durations: [
    { label: "7 jours", price: "27,99 €" },
    { label: "30 jours", price: "117,99 €" },
  ],
  pay: "Payer 117,99 €",
  confirmed: "Renouvellement confirmé",
  newEnd: "Fin de location : 5 décembre 2026",
};

export const behindDefaults = {
  headline: "En coulisses",
  steps: [
    { title: "Commande reçue", detail: "Paiement confirmé" },
    { title: "Choix de l'infrastructure", detail: "Ville, disponibilité, coût, délai" },
    { title: "Création et configuration", detail: "Windows, Bureau à distance, pare-feu" },
    { title: "Vérification", detail: "La connexion répond" },
    { title: "Accès envoyés", detail: "E-mail et espace client" },
  ],
  options: ["Infrastructure A", "Infrastructure B", "Infrastructure C"],
  monitoring: "Surveillance continue",
  support: "Une question ? L'équipe répond.",
  supportReply: "Bonjour, votre RDP est bien en ligne.",
};
