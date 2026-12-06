/**
 * IDENTITÉ DE MARQUE CENTRALISÉE — MISSION §2.
 *
 * Toute l'identité de marque vit ICI (et, à terme, dans les réglages globaux
 * WordPress). Aucun composant ne doit coder ces informations en dur.
 * Objectif : remplacer l'identité complète sans toucher à un seul composant.
 *
 * ⚠️ AVANT MISE EN PRODUCTION (voir docs/KNOWN-LIMITATIONS.md) : la marque, les
 * logos, les coordonnées, les emails, les numéros légaux et les réseaux sociaux
 * ci-dessous appartiennent au titulaire du site source. Ils doivent être
 * remplacés par ceux du client final avant tout déploiement public.
 */

export interface LegalEntity {
  name: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  bce: string;
}

export interface SocialLink {
  platform: 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'trustpilot';
  label: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  foundedYear: number;
  yearsOfExperience: number;
  locationsCount: number;
  description: string;
  investmentDisclaimer: string;
  copyrightHolder: string;
  url: string;
  defaultLocale: string;
  locales: string[];
  contact: {
    phoneDisplay: string;
    phoneE164: string;
    freephone: boolean;
    email: string;
  };
  legalEntities: LegalEntity[];
  rating: { value: number; scale: number; count: number; source: string; url: string };
  social: SocialLink[];
  logos: {
    primary: string;
    primaryWhite: string;
    footer: string;
    icon: string;
  };
  favicon: string;
}

/**
 * L'URL publique provient d'une variable d'environnement (MISSION §33).
 * En local, on retombe sur localhost.
 */
export const SITE_URL: string =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000';

export const siteConfig: SiteConfig = {
  name: "Comptoir de l'Or",
  legalName: 'Goudwisselkantoor BE BV',
  tagline: 'Spécialistes en valeur',
  foundedYear: 1984,
  yearsOfExperience: 40,
  locationsCount: 175,
  description:
    "Comptoir de l'Or est, avec 175+ emplacements, le spécialiste de l'achat et de la vente de métaux précieux, bijoux, pièces de monnaie et billets de banque. Grâce à 40 ans d'expérience, vous pouvez compter sur une évaluation précise et notre attention personnalisée.",
  investmentDisclaimer:
    "Comptoir de L'or ne fournit aucun conseil en investissement. La valeur des métaux précieux peut fluctuer. Les performances passées ne garantissent pas les performances futures.",
  copyrightHolder: 'Goudprijs B.V.',
  url: SITE_URL,
  defaultLocale: 'fr',
  locales: ['fr'],
  contact: {
    phoneDisplay: '0800 26 812',
    phoneE164: '+3280026812',
    freephone: true,
    // ⚠️ Email du domaine source — à remplacer avant production (docs/external-links-whitelist.md).
    email: 'serviceclientele@comptoirdelor.be',
  },
  legalEntities: [
    {
      name: 'Goudwisselkantoor BE BV',
      address: 'Sint-Lievenspoortstraat 305',
      postalCode: '9000',
      city: 'Gand',
      country: 'Belgique',
      bce: '0761.374.774',
    },
    {
      name: 'Edelmetaalmarkt BE BV',
      address: 'Sint-Lievenspoortstraat 305',
      postalCode: '9000',
      city: 'Gand',
      country: 'Belgique',
      bce: '0642.538.490',
    },
  ],
  rating: {
    value: 4.3,
    scale: 5,
    count: 196,
    source: 'Trustpilot',
    url: 'https://fr-be.trustpilot.com/review/comptoirdelor.be',
  },
  social: [
    {
      platform: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/lecomptoirdelor/',
    },
    {
      platform: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/comptoir.delor/',
    },
  ],
  logos: {
    primary: '/logos/comptoir-de-lor-logo.svg',
    primaryWhite: '/logos/comptoir-de-lor-logo-white.svg',
    footer: '/logos/comptoir-de-lor-logo-white.svg',
    icon: '/logos/comptoir-de-lor-icon.svg',
  },
  favicon: '/favicon.ico',
};

export default siteConfig;
