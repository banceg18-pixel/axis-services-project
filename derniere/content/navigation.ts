/**
 * NAVIGATION — données extraites du méga-menu du site source.
 * Structure prête pour un emplacement de menu WordPress (MISSION §34.3).
 * Les liens d'ACHAT pointent vers le webshop externe (shop-comptoirdelor.be) :
 * le parcours d'achat se fait hors du site principal (voir docs/external-links-whitelist.md).
 */
import type { Menu } from '@/types/content';

const SHOP = 'https://www.shop-comptoirdelor.be';

export const primaryMenu: Menu = {
  location: 'primary',
  items: [
    {
      label: 'Acheter',
      href: '/acheter/',
      icon: 'cart',
      columns: [
        {
          heading: "Tout savoir sur l'achat",
          headingHref: '/acheter/',
          links: [
            { label: "Lingot d'or", href: `${SHOP}/achat-or/lingots`, external: true },
            { label: "Lingot d'or de 1000 grammes", href: `${SHOP}/achat-or/lingots?poids=1000%C2%A0grammes`, external: true },
            { label: "Lingot d'or de 500 grammes", href: `${SHOP}/achat-or/lingots?poids=500%C2%A0grammes`, external: true },
            { label: "Lingot d'or de 250 grammes", href: `${SHOP}/achat-or/lingots?poids=250%C2%A0grammes`, external: true },
            { label: "Lingot d'or de 100 grammes", href: `${SHOP}/achat-or/lingots?poids=100%C2%A0grammes`, external: true },
            { label: 'Plus', href: `${SHOP}/achat-or/lingots`, external: true, more: true },
          ],
        },
        {
          heading: "Pièces d'or",
          headingHref: `${SHOP}/achat-or/pieces`,
          links: [
            { label: 'Napoléon français en or', href: `${SHOP}/achat-or/pieces?type-de-pi%C3%A8ce=franc-fran%C3%A7ais`, external: true },
            { label: 'Léopold en or', href: `${SHOP}/achat-or/pieces?type-de-pi%C3%A8ce=franc-belges`, external: true },
            { label: 'Krugerrand en or', href: `${SHOP}/achat-or/pieces?type-de-pi%C3%A8ce=krugerrand`, external: true },
            { label: 'Maple Leaf en or', href: `${SHOP}/achat-or/pieces?type-de-pi%C3%A8ce=maple-leaf`, external: true },
            { label: 'American Eagle en or', href: `${SHOP}/achat-or/pieces?type-de-pi%C3%A8ce=american-eagle`, external: true },
            { label: 'Plus', href: `${SHOP}/achat-or/pieces`, external: true, more: true },
          ],
        },
        {
          heading: "Lingots d'argent",
          headingHref: `${SHOP}/achat-argent/lingots`,
          links: [
            { label: "Lingot d'argent de 1000 grammes", href: `${SHOP}/achat-argent/lingots?poids=1000%C2%A0grammes`, external: true },
            { label: "Lingot d'argent de 500 grammes", href: `${SHOP}/achat-argent/lingots?poids=500%C2%A0grammes`, external: true },
            { label: "Lingot d'argent de 250 grammes", href: `${SHOP}/achat-argent/lingots?poids=250%C2%A0grammes`, external: true },
            { label: 'Plus', href: `${SHOP}/achat-argent/lingots`, external: true, more: true },
          ],
        },
        {
          heading: 'Pièces en argent',
          headingHref: `${SHOP}/achat-argent/pieces`,
          links: [
            { label: 'Franc français en argent', href: `${SHOP}/achat-argent/pieces`, external: true },
            { label: 'Franc belge en argent', href: `${SHOP}/achat-argent/pieces?type-de-pi%C3%A8ce=franc-belges`, external: true },
            { label: "Wiener Philharmoniker d'argent 1 once", href: `${SHOP}/achat-argent/pieces?type-de-pi%C3%A8ce=philarmonique`, external: true },
            { label: "Maple Leaf d'argent d'1 once", href: `${SHOP}/achat-argent/pieces?type-de-pi%C3%A8ce=maple-leaf`, external: true },
            { label: "American Eagle d'argent d'1 once", href: `${SHOP}/achat-argent/pieces?type-de-pi%C3%A8ce=american-eagle`, external: true },
            { label: 'Plus', href: `${SHOP}/achat-argent/pieces`, external: true, more: true },
          ],
        },
      ],
    },
    {
      label: 'Vendre',
      href: '/vendre/',
      icon: 'euro',
      columns: [
        {
          heading: 'Tout savoir sur la vente',
          headingHref: '/vendre/',
          links: [
            { label: 'Bijoux en or', href: '/vendre/or/bijoux/' },
            { label: 'Bracelets en or', href: '/vendre/or/bijoux/bracelets-en-or/' },
            { label: 'Chaînes en or', href: '/vendre/or/bijoux/chaines-en-or/' },
            { label: 'Bagues en or', href: '/vendre/or/bijoux/bagues-en-or/' },
            { label: 'Boucles d’oreilles en or', href: '/vendre/or/bijoux/boucles-d-oreilles-en-or/' },
            { label: 'Plus', href: '/vendre/or/bijoux/', more: true },
          ],
        },
        {
          heading: "Pièces d'or",
          headingHref: '/vendre/or/pieces/',
          links: [
            { label: 'Léopold belgique en or', href: '/vendre/or/pieces/leopold-belge-en-or/' },
            { label: 'Krugerrand en or', href: '/vendre/or/pieces/krugerrand-en-or/' },
            { label: 'Maple Leaf en or', href: '/vendre/or/pieces/maple-leaf-en-or/' },
            { label: 'Vreneli suisse en or', href: '/vendre/or/pieces/vreneli-suisse-en-or/' },
            { label: 'Napoléon français en or', href: '/vendre/or/pieces/napoleon-francais-en-or/' },
            { label: 'Plus', href: '/vendre/or/pieces/', more: true },
          ],
        },
        {
          heading: "Lingots d'or",
          headingHref: '/vendre/or/lingots/',
          links: [
            { label: 'Lingot d’or de 1000 grammes', href: '/vendre/or/lingots/lingot-d-or-de-1000-grammes/' },
            { label: 'Lingot d’or de 500 grammes', href: '/vendre/or/lingots/lingot-d-or-de-500-grammes/' },
            { label: 'Lingot d’or de 250 grammes', href: '/vendre/or/lingots/lingot-d-or-de-250-grammes/' },
            { label: 'Lingot d’or de 100 grammes', href: '/vendre/or/lingots/lingot-d-or-de-100-grammes/' },
            { label: 'Lingot d’or de 50 grammes', href: '/vendre/or/lingots/lingot-d-or-de-50-grammes/' },
            { label: 'Plus', href: '/vendre/or/lingots/', more: true },
          ],
        },
        {
          heading: "Plus d'or",
          links: [
            { label: 'Or dentaire', href: '/vendre/or/or-dentaire/' },
            { label: 'Bijoux anciens en or', href: '/vendre/or/bijoux/bijoux-anciens-en-or/' },
          ],
        },
        {
          heading: 'Argent',
          headingHref: '/vendre/argent/',
          links: [
            { label: 'Bijoux anciens en argent', href: '/vendre/argent/bijoux-anciens-en-argent/' },
            { label: 'Divers objets en argent', href: '/vendre/argent/divers-objets-en-argent/' },
            { label: 'Des lingots d’argent', href: '/vendre/argent/des-lingots-d-argent/' },
            { label: 'Coupes en argent', href: '/vendre/argent/coupes-en-argent/' },
            { label: 'Les couverts en argent', href: '/vendre/argent/les-couverts-en-argent/' },
            { label: 'Plus', href: '/vendre/argent/', more: true },
          ],
        },
        {
          heading: 'Autres métaux & objets',
          links: [
            { label: 'Diamants', href: '/vendre/diamants/' },
            { label: 'Montres', href: '/vendre/montres/' },
            { label: 'Platine', href: '/vendre/platine/des-lingots-en-platine/' },
            { label: 'Collections', href: '/vendre/collection/' },
            { label: 'Collections numismatiques', href: '/vendre/collections-numismatiques/' },
            { label: 'Billets de banque', href: '/vendre/billets-de-banque/' },
          ],
        },
      ],
    },
    {
      label: 'Enchères',
      href: '/vente-aux-encheres/',
      icon: 'veiling-hamer',
      columns: [
        {
          heading: 'Enchères',
          headingHref: '/vente-aux-encheres/',
          links: [
            { label: 'Médiation pour la vente aux enchères', href: 'https://www.goudwisselkantoor.nl/auction/sell/', external: true },
            { label: 'Agenda des prochaines enchères', href: 'https://veiling.goudwisselkantoor.nl/auctions/?lang=en', external: true },
          ],
        },
      ],
    },
    {
      label: 'À propos de nous',
      href: '/a-propos-de-nous/',
      icon: 'person',
      columns: [
        {
          heading: 'À propos de nous',
          headingHref: '/a-propos-de-nous/',
          links: [
            { label: 'Actualités', href: '/actualites/' },
            { label: 'FAQ', href: '/faq/' },
            { label: 'Chronologie', href: '/a-propos-de-nous/chronologie/' },
            { label: "Offres d'emploi", href: '/a-propos-de-nous/offres-demploi/' },
          ],
        },
      ],
    },
    {
      label: 'Service et contact',
      href: '/contact/',
      icon: 'conversation',
      columns: [
        {
          heading: 'Service et contact',
          links: [
            { label: "Bureaux et heures d'ouverture", href: '/bureaux/' },
            { label: 'Rendez-vous ?', href: '/planifiez-votre-rendez-vous/' },
            { label: 'Appelez-nous', href: '/contact/' },
            { label: 'Visite sans rendez-vous', href: '/bureaux/' },
            { label: 'Questions fréquentes', href: '/faq/' },
          ],
        },
      ],
    },
  ],
};

export const languageMenu: MenuLanguage[] = [
  { label: 'Nederlands', href: 'https://www.goudwisselkantoor.nl/', external: true },
  { label: 'Nederlands (België)', href: 'https://www.goudwisselkantoor.be/', external: true },
  { label: 'Deutsch', href: 'https://www.goldwechselhaus.de/', external: true },
];

export interface MenuLanguage {
  label: string;
  href: string;
  external: boolean;
}

export interface FooterColumn {
  heading: string;
  links: { label: string; href: string; external?: boolean }[];
}

/** Colonnes du footer (extraites du site source). */
export const footerColumns: FooterColumn[] = [
  {
    heading: 'Services',
    links: [
      { label: 'Acheter', href: '/acheter/' },
      { label: 'Vendre', href: '/vendre/' },
      { label: 'Vente aux enchères', href: '/vente-aux-encheres/' },
      { label: 'Emplacements', href: '/bureaux/' },
    ],
  },
  {
    heading: 'Emplacements',
    links: [
      { label: 'Gerpinnes', href: '/bureaux/gerpinnes/' },
      { label: 'Liège', href: '/bureaux/liege/' },
      { label: 'Namur', href: '/bureaux/namur/' },
      { label: 'Waterloo', href: '/bureaux/waterloo/' },
      { label: 'Woluwe-Saint-Lambert', href: '/bureaux/woluwe-saint-lambert/' },
      { label: 'Voir tous les emplacements', href: '/bureaux/' },
    ],
  },
  {
    heading: 'Informations',
    links: [
      { label: 'FAQ', href: '/faq/' },
      { label: 'Avis clients', href: '/critiques/' },
      { label: 'Blog', href: '/un-bien-precieux/' },
    ],
  },
  {
    heading: 'Acheter',
    links: [
      { label: "Acheter de l'or", href: '/acheter/or/' },
      { label: 'Acheter des pièces', href: '/acheter/or/pieces/' },
      { label: "Acheter de l'argent", href: '/acheter/argent/' },
    ],
  },
  {
    heading: 'Vendre',
    links: [
      { label: 'Bijoux en or', href: '/vendre/or/bijoux/' },
      { label: "Pièces d'or", href: '/vendre/or/pieces/' },
      { label: "Lingots d'or", href: '/vendre/or/lingots/' },
    ],
  },
];

export const footerBottomLinks = [
  { label: 'BCE', href: '/bce/' },
  { label: 'Déclaration de confidentialité', href: '/declaration-de-confidentialite/' },
  { label: 'Conditions générales', href: '/conditions-generales/' },
  { label: 'Avertissement', href: '/avertissement/' },
];
