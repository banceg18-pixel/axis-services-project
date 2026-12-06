import type { Metadata } from 'next';
import Link from 'next/link';
import Offers from '@/components/sections/Offers';
import PageIntro from '@/components/sections/PageIntro';
import ServiceBenefits from '@/components/sections/ServiceBenefits';
import ServicePanels from '@/components/sections/ServicePanels';
import ServicePillars from '@/components/sections/ServicePillars';
import Testimonials from '@/components/sections/Testimonials';
import WorkTeaserGrid from '@/components/sections/WorkTeaserGrid';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { expertise as expertiseAssets } from '@/data/services';
import { locales, type Locale } from '@/i18n/config';
import { href } from '@/lib/href';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return { title: t.metadata.services.title, description: t.metadata.services.description };
}

/**
 * /services — the opener with a shortcut to each expertise, the two
 * offers, how we work, the four expertises in detail (each leading to its
 * own page), what you gain, testimonials and work.
 */
export default function ServicesPage({ params }: { params: { lang: Locale } }) {
  const t = getContent(params.lang);
  const { lang } = params;
  const { hero } = t.services;

  return (
    <>
      <PageIntro
        title={hero.title}
        highlight={hero.highlight}
        body={hero.body}
        cta={{ label: hero.cta, href: `${href(lang, '/contact')}#reserver` }}
      >
        {/* shortcuts to the four expertises below */}
        <Reveal y={20} delay={0.55} className="mt-12 dk:mt-16">
          <ul className="grid gap-px overflow-hidden rounded-card border border-white/[0.08] bg-white/[0.08] tb:grid-cols-2 dk:grid-cols-4">
            {t.expertise.map((item, i) => (
              <li key={item.number}>
                <Link
                  href={`#${expertiseAssets[i].id}`}
                  className="group flex h-full items-center justify-between gap-4 bg-jet px-5 py-5 transition-colors duration-300 hover:bg-[#111] dk:px-6 dk:py-7"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[12px] text-green">{item.number}</span>
                    <span className="text-[17px] text-white">{item.title}</span>
                  </span>
                  <svg width="12" height="14" viewBox="0 0 12 14" fill="none" aria-hidden className="shrink-0 text-grey-light transition-[transform,color] duration-300 group-hover:translate-y-0.5 group-hover:text-green">
                    <path d="M6 1v12M1 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </PageIntro>

      <Offers lang={lang} />
      <ServicePillars lang={lang} />
      <ServicePanels lang={lang} />
      <ServiceBenefits title={t.services.benefits.title} items={t.services.benefits.items} />
      <Testimonials lang={lang} />
      <WorkTeaserGrid lang={lang} />
    </>
  );
}
