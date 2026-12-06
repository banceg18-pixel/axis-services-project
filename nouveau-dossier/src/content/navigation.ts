import locations from "./locations.json";

export interface NavSubItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface NavColumnItem {
  label: string;
  href: string;
  external?: boolean;
  children?: NavSubItem[];
}

export interface NavMenuItem {
  label: string;
  href: string;
  iconClass: string;
  columns: NavColumnItem[];
}


// Navigation reduced to what exists on the site today. The previous menus
// (buy / sell / auctions / about / service, ~190 links) belonged to another
// business and are archived in data/_archive-legacy/src-content/.
// Add entries here as pages are created.

export const uspItems = [
  { label: "Estimation gratuite", href: "/estimation-gratuite/" },
];

export const topMenu = [
  { label: "Contact", href: "/contact/" },
  { label: "Service client", href: "/faq/" },
];

// Langues proposées par le sélecteur globe. Le contenu du site est pour l'instant
// en français uniquement : le picker reflète la langue choisie (UI), la vraie
// traduction des pages reste à brancher. `code` = locale, `active` = langue par défaut.
export const languagePicker: { label: string; code: string; href: string; hreflang: string; active?: boolean }[] = [
  { label: "Français", code: "fr", href: "/", hreflang: "fr", active: true },
  { label: "English", code: "en", href: "/", hreflang: "en" },
  { label: "Nederlands", code: "nl", href: "/", hreflang: "nl" },
  { label: "Deutsch", code: "de", href: "/", hreflang: "de" },
];

export const mainMenu: NavMenuItem[] = [
  {
    label: "Acheter",
    href: "/acheter/",
    iconClass: "menu-buy",
    columns: [
      { label: "Tout savoir sur l'achat", href: "/acheter/" },
      {
        label: "Lingot d'or",
        href: "/boutique/achat-or/lingots/",
        children: [
          { label: "Lingot d'or de 1000 grammes", href: "/boutique/achat-or/lingots/" },
          { label: "Lingot d'or de 500 grammes", href: "/boutique/achat-or/lingots/" },
          { label: "Lingot d'or de 250 grammes", href: "/boutique/achat-or/lingots/" },
          { label: "Lingot d'or de 100 grammes", href: "/boutique/achat-or/lingots/" },
          { label: "Lingot d'or de 50 grammes", href: "/boutique/achat-or/lingots/" },
          { label: "Plus", href: "/boutique/achat-or/lingots/" },
        ],
      },
      {
        label: "Pièces d'or",
        href: "/boutique/achat-or/pieces/",
        children: [
          { label: "Napoléon français en or", href: "/boutique/achat-or/pieces/" },
          { label: "Léopold en or", href: "/boutique/achat-or/pieces/" },
          { label: "Krugerrand en or", href: "/boutique/achat-or/pieces/" },
          { label: "Maple Leaf en or", href: "/boutique/achat-or/pieces/" },
          { label: "American Eagle en or", href: "/boutique/achat-or/pieces/" },
          { label: "Plus", href: "/boutique/achat-or/pieces/" },
        ],
      },
      {
        label: "Lingots d'argent",
        href: "/boutique/achat-argent/lingots/",
        children: [
          { label: "Lingot d'argent de 1000 grammes", href: "/boutique/achat-argent/lingots/" },
          { label: "Lingot d'argent de 500 grammes", href: "/boutique/achat-argent/lingots/" },
          { label: "Lingot d'argent de 250 grammes", href: "/boutique/achat-argent/lingots/" },
          { label: "Plus", href: "/boutique/achat-argent/lingots/" },
        ],
      },
      {
        label: "Pièces en argent",
        href: "/boutique/achat-argent/pieces/",
        children: [
          { label: "Franc français en argent", href: "/boutique/achat-argent/pieces/" },
          { label: "Franc belge en argent", href: "/boutique/achat-argent/pieces/" },
          { label: "Wiener Philharmoniker d'argent 1 once", href: "/boutique/achat-argent/pieces/" },
          { label: "Maple Leaf d'argent d'1 once", href: "/boutique/achat-argent/pieces/" },
          { label: "American Eagle d'argent d'1 once", href: "/boutique/achat-argent/pieces/" },
          { label: "Plus", href: "/boutique/achat-argent/pieces/" },
        ],
      },
    ],
  },
  {
    label: "Vendre",
    href: "/vendre/",
    iconClass: "menu-sell",
    columns: [
      { label: "Tout savoir sur la vente", href: "/vendre/" },
      {
        label: "Bijoux en or",
        href: "/vendre/or/bijoux/",
        children: [
          { label: "Bracelets en or", href: "/vendre/or/bijoux/bracelets-en-or/" },
          { label: "Chaînes en or", href: "/vendre/or/bijoux/chaines-en-or/" },
          { label: "Bagues en or", href: "/vendre/or/bijoux/bagues-en-or/" },
          { label: "Bijoux en or locaux", href: "/vendre/or/bijoux/bijoux-en-or-locaux/" },
          { label: "Boucles d'oreilles en or", href: "/vendre/or/bijoux/boucles-d-oreilles-en-or/" },
          { label: "Plus", href: "/vendre/or/bijoux/" },
        ],
      },
      {
        label: "Pièces d'or",
        href: "/vendre/or/pieces/",
        children: [
          { label: "Leopold belgique en or", href: "/vendre/or/pieces/leopold-belge-en-or/" },
          { label: "Krugerrand en or", href: "/vendre/or/pieces/krugerrand-en-or/" },
          { label: "Maple Leaf en or", href: "/vendre/or/pieces/maple-leaf-en-or/" },
          { label: "Vreneli suisse en or", href: "/vendre/or/pieces/vreneli-suisse-en-or/" },
          { label: "Napoléon français en or", href: "/vendre/or/pieces/napoleon-francais-en-or/" },
          { label: "Plus", href: "/vendre/or/pieces/" },
        ],
      },
      {
        label: "Lingots d'or",
        href: "/vendre/or/lingots/",
        children: [
          { label: "Lingot d'or de 1000 grammes", href: "/vendre/or/lingots/lingot-d-or-de-1000-grammes/" },
          { label: "Lingot d'or de 500 grammes", href: "/vendre/or/lingots/lingot-d-or-de-500-grammes/" },
          { label: "Lingot d'or de 250 grammes", href: "/vendre/or/lingots/lingot-d-or-de-250-grammes/" },
          { label: "Lingot d'or de 100 grammes", href: "/vendre/or/lingots/lingot-d-or-de-100-grammes/" },
          { label: "Lingot d'or de 50 grammes", href: "/vendre/or/lingots/lingot-d-or-de-50-grammes/" },
          { label: "Plus", href: "/vendre/or/lingots/" },
        ],
      },
      {
        label: "Plus d'or",
        href: "/vendre/or/or-dentaire/",
        children: [
          { label: "Or dentaire", href: "/vendre/or/or-dentaire/" },
          { label: "Bijoux anciens en or", href: "/vendre/or/bijoux/bijoux-anciens-en-or/" },
        ],
      },
      {
        label: "Argent",
        href: "/vendre/argent/",
        children: [
          { label: "Bijoux anciens en argent", href: "/vendre/argent/bijoux-anciens-en-argent/" },
          { label: "Divers objets en argent", href: "/vendre/argent/divers-objets-en-argent/" },
          { label: "Des lingots d'argent", href: "/vendre/argent/des-lingots-d-argent/" },
          { label: "Coupes en argent", href: "/vendre/argent/coupes-en-argent/" },
          { label: "Les couverts en argent", href: "/vendre/argent/les-couverts-en-argent/" },
          { label: "Plus", href: "/vendre/argent/" },
        ],
      },
      {
        label: "Diamants",
        href: "/vendre/diamants/",
        children: [
          { label: "Brillant", href: "/vendre/diamants/" },
          { label: "Diamants", href: "/vendre/diamants/" },
        ],
      },
      { label: "Types de montres", href: "/vendre/montres/" },
      {
        label: "Platine",
        href: "/vendre/platine/",
        children: [{ label: "Des lingots en platine", href: "/vendre/platine/des-lingots-en-platine/" }],
      },
      {
        label: "Collections",
        href: "/vendre/collection/",
        children: [
          { label: "Collections numismatiques", href: "/vendre/collections-numismatiques/" },
          { label: "Billets de banque", href: "/vendre/billets-de-banque/" },
        ],
      },
    ],
  },
  {
    label: "À propos de nous",
    href: "/a-propos-de-nous/",
    iconClass: "menu-about-us",
    columns: [
      { label: "Actualités", href: "/actualites/" },
      { label: "FAQ", href: "/faq/" },
      { label: "Offres d'emploi", href: "/offres-d-emploi/" },
    ],
  },
  {
    label: "Service et contact",
    href: "/contact/",
    iconClass: "menu-service",
    columns: [
      { label: "Rendez-vous?", href: "/planifiez-votre-rendez-vous/" },
      { label: "Appelez nous", href: "/contact/#appelez-nous" },
      { label: "Visite sans rendez-vous", href: "/bureaux/#visite-sans-rendez-vous" },
      { label: "Questions fréquentes", href: "/faq/" },
    ],
  },
];


export const footerColumns = [
  {
    title: "Services",
    links: [
      { label: "Acheter", href: "/acheter/" },
      { label: "Vendre", href: "/vendre/" },
      { label: "Estimation gratuite", href: "/estimation-gratuite/" },
    ],
  },
  {
    title: "Emplacements",
    // Built from locations.json: empty until locations exist, then the first five.
    links: [
      ...(locations as { title: string; slug: string }[]).slice(0, 5).map((l) => ({
        label: l.title,
        href: `/${l.slug.replace(/^\/+|\/+$/g, "")}/`,
      })),
      { label: "Voir tous les emplacements", href: "/bureaux/" },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "FAQ", href: "/faq/" },
      { label: "Avis clients", href: "/critiques/" },
      { label: "Actualités", href: "/actualites/" },
    ],
  },
  {
    title: "Acheter",
    links: [
      { label: "Acheter de l'or", href: "/acheter/or/" },
      { label: "Acheter des pièces", href: "/acheter/pieces/" },
      { label: "Acheter de l'argent", href: "/acheter/argent/" },
    ],
  },
  {
    title: "Vendre",
    links: [
      { label: "Bijoux en or", href: "/vendre/or/bijoux/" },
      { label: "Pièces d'or", href: "/vendre/or/pieces/" },
      { label: "Lingots d'or", href: "/vendre/or/lingots/" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "Contacter", href: "/contact/" },
      { label: "Planifiez votre rendez-vous", href: "/planifiez-votre-rendez-vous/" },
      { label: "Emplacements", href: "/bureaux/" },
    ],
  },
  {
    title: "Maison Joubert",
    links: [
      { label: "À propos de nous", href: "/a-propos-de-nous/" },
      { label: "Offres d'emploi", href: "/offres-d-emploi/" },
    ],
  },
];

export const footerTopLinks: { label: string; href: string }[] = [
  { label: "Vendre", href: "/vendre/" },
  { label: "Estimation gratuite", href: "/estimation-gratuite/" },
  { label: "Planifiez votre rendez-vous", href: "/planifiez-votre-rendez-vous/" },
];

export const footerSubLinks: { label: string; href: string }[] = [
  { label: "Mentions légales", href: "/mentions-legales/" },
  { label: "Politique de confidentialité", href: "/politique-de-confidentialite/" },
  { label: "Conditions de vente", href: "/conditions-de-vente/" },
];

// PLACEHOLDER links ("#") — replace with the real profile URLs.
export const socialLinks: { label: string; href: string; iconClass: string }[] = [
  { label: "Facebook", href: "#", iconClass: "gico-facebook--gold" },
  { label: "Instagram", href: "#", iconClass: "gico-instagram--gold" },
  { label: "LinkedIn", href: "#", iconClass: "gico-linkedin--gold" },
];

/** Every label/href pair the navigation exposes, for routes that have no page yet. */
export function findNavLabel(route: string): string | null {
  const norm = (href: string) => href.replace(/\/+$/, "") || "/";
  const wanted = norm(route);
  const pairs: { label: string; href: string }[] = [];
  for (const item of mainMenu) {
    pairs.push(item);
    for (const col of item.columns) {
      pairs.push(col);
      for (const child of col.children ?? []) pairs.push(child);
    }
  }
  pairs.push(...topMenu, ...footerTopLinks, ...footerSubLinks);
  for (const col of footerColumns) pairs.push(...col.links);
  return pairs.find((p) => !p.href.startsWith('http') && norm(p.href) === wanted)?.label ?? null;
}
