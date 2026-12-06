/**
 * Structural data for the 3 case studies — text lives in `content/{lang}.ts`
 * (`caseStudies[]`), matched to these entries by `slug`.
 */
export type ProjectAssets = {
  slug: string;
  thumb: string;
  hero: string;
  midImage: string;
  avatar: string;
};

export const projectAssets: ProjectAssets[] = [
  {
    slug: 'suivi-de-production-pme-industrielle',
    thumb: '/images/axis/case1-suivi-production.jpg',
    hero: '/images/axis/case1-suivi-production.jpg',
    midImage: '/images/axis/case1-mid.jpg',
    avatar: '/images/axis/case1-avatar.jpg',
  },
  {
    slug: 'automatisation-facturation-cabinet-conseil',
    thumb: '/images/axis/case2-cabinet-conseil.jpg',
    hero: '/images/axis/case2-cabinet-conseil.jpg',
    midImage: '/images/axis/case2-mid.jpg',
    avatar: '/images/axis/case2-avatar.jpg',
  },
  {
    slug: 'tableau-de-bord-pilotage-distribution',
    thumb: '/images/axis/case3-distribution.jpg',
    hero: '/images/axis/case3-distribution.jpg',
    midImage: '/images/axis/case3-mid.jpg',
    avatar: '/images/axis/case3-avatar.jpg',
  },
];

export const getProjectAssets = (slug: string) => projectAssets.find((p) => p.slug === slug);

/** wraps around to the next case study, by slug order */
export const getNextSlug = (slug: string) => {
  const i = projectAssets.findIndex((p) => p.slug === slug);
  const next = projectAssets[(i + 1) % projectAssets.length];
  return next.slug;
};
