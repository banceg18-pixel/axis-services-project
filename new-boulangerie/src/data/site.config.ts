// Site-wide identity, links & contact details — La Boulangerie de Paris.
// TODO (à fournir par la boulangerie) : domaine, e-mail, téléphone, adresse exacte, comptes réseaux sociaux.
export const site = {
  url: "https://laboulangeriedeparis.example", // TODO: remplacer (domaine final)
  title: "La Boulangerie de Paris",
  slogan: "Un goût de Paris, dans chaque bouchée",
  description:
    "La Boulangerie de Paris — boulangerie artisanale premium à Cotonou. Pains, viennoiseries et pâtisseries façonnés selon le savoir-faire parisien, entre tradition et modernité.",
} as const;

export const nav = {
  header: [
    { label: "À propos", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Boutique", href: "/framer-commerce" },
  ],
  menu: [
    { label: "Boutique", href: "/framer-commerce" },
    { label: "À propos", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  footer: [
    [{ label: "ACCUEIL", href: "/" }, { label: "À PROPOS", href: "/about" }],
    [{ label: "BOUTIQUE", href: "/framer-commerce" }, { label: "CONTACT", href: "/contact" }],
    [{ label: "INSTAGRAM", href: "https://instagram.com/", external: true }, { label: "FACEBOOK", href: "https://facebook.com/", external: true }], // TODO: comptes réels
    [{ label: "Cotonou, Bénin", href: "https://www.google.com/maps/search/La+Boulangerie+de+Paris+Cotonou", external: true }],
  ],
  copyright: "© La Boulangerie de Paris 2026 · Tous droits réservés",
  credit: { label: "DESIGN & CREATED BY MINO", href: "https://www.framer.com/@bao-chan-lsn0jd/" }, // licence du template : à conserver
  bottom: [{ label: "CONDITIONS GÉNÉRALES", href: "/legal/term" }],
  cart: "Panier",
} as const;

export const notFound = {
  title: "Page introuvable",
  text: "Cette page n'est pas (encore) sortie du four.",
  cta: { label: "Retour à l'accueil", href: "/" },
} as const;
