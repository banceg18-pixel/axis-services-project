'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import BulletList from '@/components/ui/BulletList';
import ClipReveal from '@/components/ui/ClipReveal';
import ParallaxMedia from '@/components/ui/ParallaxMedia';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { expertise as expertiseAssets, expertisePath } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { getCaseStudies } from '@/lib/caseStudies';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

/** A small linked card: the case study that shows the expertise at work. */
function WorkTeaser({
  lang,
  slug,
  label,
  learnMore,
}: {
  lang: Locale;
  slug: string;
  label: string;
  learnMore: string;
}) {
  const project = getCaseStudies(lang).find((p) => p.slug === slug);
  if (!project) return null;
  return (
    <Link
      href={href(lang, `/work/${project.slug}`)}
      className="group flex max-w-[560px] gap-4 rounded-card border border-white/[0.08] bg-[#111] p-3 transition-colors duration-300 hover:border-white/20"
    >
      <span className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-label">
        <Image
          src={project.thumb}
          {...blurProps(project.thumb)}
          alt=""
          fill
          sizes="88px"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
        />
      </span>
      <span className="flex min-w-0 flex-col justify-center">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-green">{label}</span>
        <span className="mt-1 text-[15px] font-medium leading-snug text-white">{project.title}</span>
        <span className="mt-2 inline-flex items-center gap-2 text-[14px] text-grey-light transition-colors duration-300 group-hover:text-white">
          {learnMore}
          <svg width="14" height="10" viewBox="0 0 16 12" fill="none" aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  );
}

/**
 * The four areas of expertise in detail, each anchored by its `id`
 * (/services#ia…) and leading to its own page. Desktop: the text blocks scroll on the left, each about a
 * screen tall, while on the right a photo stays pinned and cross-fades to
 * the expertise being read (all four are loaded up front). Below 992px each
 * block carries its own photo.
 */
export default function ServicePanels({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const items = t.expertise.map((item, i) => ({ ...item, ...expertiseAssets[i] }));
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const blocks = Array.from(list.current?.querySelectorAll<HTMLElement>('[data-expertise]') ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.expertise));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    blocks.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section section-gap">
      <div className="container">
        <BandReveal className="w-fit">
          <h2>{t.services.expertiseTitle}</h2>
        </BandReveal>

        <div className="mt-12 grid gap-20 dk:mt-0 dk:grid-cols-2 dk:gap-[clamp(48px,5vw,96px)]">
          <div ref={list} className="flex flex-col gap-20 dk:gap-0">
            {items.map((item, i) => (
              <article
                key={item.id}
                id={item.id}
                data-expertise={i}
                className="scroll-mt-[calc(var(--nav-h)+24px)] dk:flex dk:min-h-[var(--screen-h)] dk:scroll-mt-0 dk:flex-col dk:justify-center"
              >
                <ParallaxMedia
                  src={item.image}
                  {...blurProps(item.image)}
                  alt={item.title}
                  sizes="100vw"
                  className="mb-8 aspect-[4/3] tb:aspect-[16/10] dk:hidden"
                />
                <Reveal y={28}>
                  <span className="font-mono text-[12px] text-green">{item.number}</span>
                  <h3 className="mt-4 font-display text-[clamp(30px,3.4vw,56px)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-5 max-w-[540px] text-[16px] leading-[1.65] text-grey-light tb:text-[17px]">{item.page.body}</p>
                  <BulletList
                    items={item.page.benefits.map((b) => b.title)}
                    className="mt-7 tb:grid tb:grid-cols-2 tb:gap-x-8 tb:gap-y-3"
                  />
                  <ArrowButton href={href(lang, expertisePath(i))} size="md" className="mt-8">
                    {t.services.detail.discover}
                  </ArrowButton>
                </Reveal>
                <Reveal y={20} delay={0.15} className="mt-9">
                  <WorkTeaser
                    lang={lang}
                    slug={item.featuredWork}
                    label={t.services.relatedWork}
                    learnMore={t.services.workTeaserLearnMore}
                  />
                </Reveal>
              </article>
            ))}
          </div>

          {/* desktop: the photo of the expertise being read, pinned */}
          <div className="hidden dk:block">
            <div className="sticky top-[calc(var(--screen-h)*0.12)] h-[calc(var(--screen-h)*0.76)] overflow-hidden rounded-card bg-ink">
              <ClipReveal>
                {items.map((item, i) => (
                  <Image
                    key={item.id}
                    src={item.image}
                    {...blurProps(item.image)}
                    alt=""
                    fill
                    sizes="50vw"
                    className={cn(
                      'object-cover transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      i === active ? 'scale-100 opacity-100' : 'scale-[1.08] opacity-0',
                    )}
                  />
                ))}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </ClipReveal>
              <span className="absolute bottom-6 left-6 font-mono text-[12px] text-white/80">
                <span className="mr-3 text-green">{items[active].number}</span>
                {items[active].title}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
