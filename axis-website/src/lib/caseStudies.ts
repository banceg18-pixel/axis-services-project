import { getContent } from '@/content';
import { getProjectAssets, projectAssets } from '@/data/projects';
import type { Locale } from '@/i18n/config';

/** Case study text (per language) joined with its structural assets (images), by slug. */
export function getCaseStudies(lang: Locale) {
  const t = getContent(lang);
  return t.caseStudies.map((cs) => {
    const assets = getProjectAssets(cs.slug) ?? projectAssets[0];
    return { ...cs, ...assets };
  });
}

export type CaseStudy = ReturnType<typeof getCaseStudies>[number];

export function getCaseStudy(lang: Locale, slug: string) {
  return getCaseStudies(lang).find((cs) => cs.slug === slug);
}
