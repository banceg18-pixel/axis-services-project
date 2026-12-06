/**
 * Structural data for the 4 expertise areas — text lives in `content/{lang}.ts`
 * (`expertise[]`), matched to these entries by array index. `id` anchors each
 * expertise on /services (e.g. /services#ia); `slug` is its own page
 * (/services/intelligence-artificielle).
 */
export const expertise = [
  {
    id: 'applications',
    slug: 'applications-metiers',
    image: '/images/axis/exp-apps-metiers.jpg',
    featuredWork: 'suivi-de-production-pme-industrielle',
  },
  {
    id: 'automatisation',
    slug: 'automatisation',
    image: '/images/axis/exp-automatisation.jpg',
    featuredWork: 'automatisation-facturation-cabinet-conseil',
  },
  { id: 'ia', slug: 'intelligence-artificielle', image: '/images/axis/exp-ia.jpg', featuredWork: 'tableau-de-bord-pilotage-distribution' },
  { id: 'data', slug: 'pilotage-data', image: '/images/axis/exp-pilotage-data.jpg', featuredWork: 'suivi-de-production-pme-industrielle' },
];

/** the page of an expertise */
export const expertisePath = (index: number) => `/services/${expertise[index].slug}`;

/**
 * The illustration on each key-figure card (`content/{lang}.ts` `stats[]`,
 * matched by array index): a 4-week timeline, a half-hour clock face, and
 * a company-size range.
 */
export const keyFigureVisuals = ['timeline', 'clock', 'range'] as const;

/** One photo per offer (`content/{lang}.ts` `offers[]`, by index): a site at work, connected systems. */
export const offerImages = ['/images/axis/about-developpeur.jpg', '/images/axis/exp-automatisation.jpg'];

/**
 * The two small drawings an open offer shows, by index, filled with the
 * words of its `panels`: a local search result and booking slots for the
 * visibility offer, a chain of automated tasks and a rising chart for the
 * automation one.
 */
export const offerVisuals = [
  ['search', 'slots'],
  ['flow', 'chart'],
] as const;
export type OfferVisual = (typeof offerVisuals)[number][number];

/**
 * One photo per step of "how it works" on the home page (`content/{lang}.ts`
 * `process[]`, by index): a first conversation, a plan on the wall, the
 * build, the finished tool running.
 */
export const processImages = [
  '/images/axis/milestone-aujourdhui.jpg',
  '/images/axis/pillar-strategie.jpg',
  '/images/axis/milestone-expertise.jpg',
  '/images/axis/exp-pilotage-data.jpg',
];

/** Structural data for the "industries served" carousel — text in `content/{lang}.ts` (`industries[]`). */
export const industries = [
  { image: '/images/axis/ind-industrie.jpg', href: '/services' },
  { image: '/images/axis/ind-conseil.jpg', href: '/services' },
  { image: '/images/axis/ind-distribution.jpg', href: '/services' },
  { image: '/images/axis/ind-sante.jpg', href: '/services' },
];

/** Structural data for the /services hero slider — text in `content/{lang}.ts` (`services.pillars[]`). */
export const servicePillars = [
  { image: '/images/axis/pillar-strategie.jpg' },
  { image: '/images/axis/pillar-scalable.jpg' },
  { image: '/images/axis/pillar-mesurable.jpg' },
];

/** Structural data for the /about milestones rail — text in `content/{lang}.ts` (`about.milestones[]`). */
export const milestones = [
  { image: '/images/axis/milestone-constat.jpg' },
  { image: '/images/axis/milestone-methode.jpg' },
  { image: '/images/axis/milestone-expertise.jpg' },
  { image: '/images/axis/milestone-aujourdhui.jpg' },
];
