// Généré par scripts/data.mjs depuis src/generated/pages/*.json (variante desktop). Ne pas éditer à la main : relancer le script.
// Contenu de démonstration du template Saro (`demo: true`) : à remplacer avant publication (voir npm run check:launch).

export const careers = [
  {
    "title": "Senior Product Designer",
    "team": "Design",
    "location": "Berlin or remote",
    "type": "Full time",
    "href": "./contact",
    "demo": true
  },
  {
    "title": "Staff Backend Engineer, Payments",
    "team": "Engineering",
    "location": "Lisbon",
    "type": "Full time",
    "href": "./contact",
    "demo": true
  },
  {
    "title": "Finance Operations Lead",
    "team": "Operations",
    "location": "London",
    "type": "Full time",
    "href": "./contact",
    "demo": true
  },
  {
    "title": "Customer Success Manager",
    "team": "Customers",
    "location": "New York",
    "type": "Full time",
    "href": "./contact",
    "demo": true
  }
] as const;

export const careersContact = {
  "prompt": "Don’t see your role?",
  "email": "viyako.designs@gmail.com" // TODO: remplacer
} as const;
