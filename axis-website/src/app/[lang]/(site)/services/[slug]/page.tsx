import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageIntro from '@/components/sections/PageIntro';
import ServiceBenefits from '@/components/sections/ServiceBenefits';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { expertise, expertisePath } from '@/data/services';
import { locales, type Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';

export function generateStaticParams() {
  return locales.flatMap((lang) => expertise.map((e) => ({ lang, slug: e.slug })));
}

/* the four pages are built ahead of time; an unknown slug is a 404 */
export const dynamicParams = false;

const indexOf = (slug: string) => expertise.findIndex((e) => e.slug === slug);

export function generateMetadata({ params }: { params: { lang: Locale; slug: string } }): Metadata {
  const t = getContent(params.lang);
  const item = t.expertise[indexOf(params.slug)];
  if (!item) return { title: t.metadata.services.title };
  return { title: `${item.title} | ${t.metadata.services.title}`, description: item.page.body };
}

/**
 * The page of one expertise (/services/automatisation…): the opener with
 * its photo, why it matters (the title held on the left on desktop while the
 * text scrolls), the four benefits, what clients achieved (before → what
 * was set up → result), then the next expertise as one large link.
 */
export default function ExpertisePage({ params }: { params: { lang: Locale; slug: string } }) {
  const { lang } = params;
  const index = indexOf(params.slug);
  if (index === -1) notFound();

  const t = getContent(lang);
  const item = t.expertise[index];
  const { page } = item;
  const detail = t.services.detail;
  const nextIndex = (index + 1) % expertise.length;

  return (
    <>
      <PageIntro
        compact
        title={page.title}
        highlight={page.highlight}
        body={page.body}
        cta={{ label: detail.cta, href: `${href(lang, '/contact')}#reserver`, note: detail.ctaNote }}
        image={{ src: expertise[index].image, alt: page.imageAlt }}
      />

      <section className="section section-gap">
        <div className="container grid gap-10 dk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dk:gap-16">
          <div>
            <BandReveal className="w-fit dk:sticky dk:top-[calc(var(--nav-h)+24px)]">
              <h2 className="max-w-[15ch]">{page.whyTitle}</h2>
            </BandReveal>
          </div>
          <div className="flex flex-col gap-6 dk:gap-8 dk:pt-2">
            {page.why.map((text, i) => (
              <Reveal key={i} y={24} delay={i * 0.08}>
                <p
                  className={cn(
                    'max-w-[680px]',
                    i === 0
                      ? 'text-[clamp(20px,1.8vw,28px)] leading-[1.45] text-white'
                      : 'text-[16px] leading-[1.7] text-grey-light tb:text-[17px]',
                  )}
                >
                  {text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ServiceBenefits title={detail.benefitsTitle} items={page.benefits} />

      {t.clientCases.length > 0 && (
        <section className="section section-gap">
          <div className="container">
            <div className="flex flex-col gap-5 dk:flex-row dk:items-end dk:justify-between">
              <BandReveal className="w-fit">
                <h2>{detail.casesTitle}</h2>
              </BandReveal>
              <Reveal y={20} delay={0.2}>
                <p className="max-w-[420px] text-[16px] leading-[1.6] text-grey-light">{detail.casesBody}</p>
              </Reveal>
            </div>

            <div className="mt-12 flex flex-col gap-5 dk:mt-16">
              {t.clientCases.map((c) => (
                <Reveal key={c.name} y={32}>
                  <article className="rounded-card border border-white/[0.08] bg-[#111] p-6 tb:p-8 dk:p-12">
                    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-display text-[clamp(28px,2.6vw,44px)] font-semibold leading-none tracking-[-0.04em] text-white">
                        {c.name}
                      </span>
                      <span className="text-[15px] text-grey-light">{c.sector}</span>
                    </p>
                    {/* hairlines between the three steps: the 1px gaps let the list's colour through */}
                    <ol className="mt-8 grid gap-px overflow-hidden rounded-label bg-white/[0.08] dk:mt-10 dk:grid-cols-3">
                      {[
                        { label: detail.before, text: c.before },
                        { label: detail.done, text: c.done },
                        { label: detail.result, text: c.result },
                      ].map((step, i) => (
                        <li key={step.label} className={cn('p-5 tb:p-6 dk:p-8', i === 2 ? 'bg-[#141a10]' : 'bg-[#111]')}>
                          <p className="flex items-baseline gap-3 text-[13px]">
                            <span className="font-mono text-green">0{i + 1}</span>
                            <span className="text-white/55">{step.label}</span>
                          </p>
                          <p className={cn('mt-3 text-[17px] leading-[1.55]', i === 2 ? 'font-medium text-green' : 'text-white/85')}>
                            {step.text}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-gap">
        <div className="container">
          <Reveal y={24}>
            <Link href={href(lang, expertisePath(nextIndex))} className="group block border-t border-white/10 pt-8 dk:pt-12">
              <span className="text-[15px] text-grey-light">{detail.next}</span>
              <span className="mt-4 flex items-center justify-between gap-6">
                <span className="font-display text-[clamp(34px,5.6vw,92px)] font-semibold leading-[1] tracking-[-0.045em] text-white transition-colors duration-500 group-hover:text-green">
                  {t.expertise[nextIndex].title}
                </span>
                <span className="grid h-[clamp(48px,5vw,80px)] w-[clamp(48px,5vw,80px)] shrink-0 place-items-center rounded-full bg-white text-jet transition-[transform,background-color] duration-500 ease-strata group-hover:translate-x-2 group-hover:bg-green">
                  <svg width="22" height="16" viewBox="0 0 16 12" fill="none" aria-hidden>
                    <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
