import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import BulletList from '@/components/ui/BulletList';
import ClipReveal from '@/components/ui/ClipReveal';
import ParallaxMedia from '@/components/ui/ParallaxMedia';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { getNextSlug } from '@/data/projects';
import { locales, type Locale } from '@/i18n/config';
import { getCaseStudies, getCaseStudy } from '@/lib/caseStudies';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

export function generateStaticParams() {
  return locales.flatMap((lang) => getCaseStudies(lang).map((p) => ({ lang, slug: p.slug })));
}

/* every case study is built ahead of time; an unknown slug is a 404 */
export const dynamicParams = false;

export function generateMetadata({
  params,
}: {
  params: { lang: Locale; slug: string };
}): Metadata {
  const project = getCaseStudy(params.lang, params.slug);
  if (!project) return { title: getContent(params.lang).metadata.work.title };
  return { title: `${project.title} | ${getContent(params.lang).metadata.work.title}`, description: project.summary };
}

/** One chapter of the story: its number and name on the left, the text (and list) on the right. */
function Chapter({ number, label, text, bullets }: { number: string; label: string; text: string; bullets?: string[] }) {
  return (
    <Reveal y={28} className="grid gap-5 border-t border-white/10 py-10 dk:grid-cols-12 dk:gap-10 dk:py-16">
      <p className="flex items-baseline gap-4 dk:col-span-4">
        <span className="font-mono text-[12px] text-green">{number}</span>
        <span className="font-display text-[22px] font-semibold tracking-[-0.02em] text-white dk:text-[26px]">{label}</span>
      </p>
      <div className="dk:col-span-8">
        <p className="max-w-[760px] text-[clamp(18px,1.6vw,24px)] leading-[1.5] text-white/85">{text}</p>
        {bullets && <BulletList items={bullets} className="mt-8 tb:grid tb:grid-cols-2 tb:gap-x-10 tb:gap-y-3" />}
      </div>
    </Reveal>
  );
}

/**
 * A case study: back link, title (white-and-green band) with its
 * summary and results, a large drifting photo, then the story in three
 * chapters around a second photo, the pull quote set large, the client's
 * words, and the next case study as one large photo link.
 */
export default function WorkDetailPage({ params }: { params: { lang: Locale; slug: string } }) {
  const { lang } = params;
  const t = getContent(lang);
  const project = getCaseStudy(lang, params.slug);
  if (!project) notFound();
  const next = getCaseStudy(lang, getNextSlug(params.slug))!;
  const labels = t.work.sectionLabels;
  const quote = (text: string) => (lang === 'fr' ? `« ${text} »` : `“${text}”`);

  return (
    <>
      {/* opener */}
      <section className="section pt-[clamp(32px,6vh,80px)]">
        <div className="container">
          <Reveal y={12}>
            <Link
              href={href(lang, '/work')}
              className="group inline-flex items-center gap-3 text-[15px] text-grey-light transition-colors duration-300 hover:text-white"
            >
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
                <path d="M15 6H1M6 1L1 6l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t.work.allWork}
            </Link>
          </Reveal>
          <BandReveal className="mt-10 w-fit dk:mt-14">
            <h1 className="max-w-[22ch] font-display text-[clamp(34px,5.2vw,84px)] font-semibold leading-[1.02] tracking-[-0.04em]">
              {project.title}
            </h1>
          </BandReveal>
          <div className="mt-8 grid gap-8 dk:mt-10 dk:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] dk:items-end dk:gap-16">
            <Reveal y={20} delay={0.35}>
              <p className="max-w-[600px] text-[16px] leading-[1.6] text-grey-light tb:text-[18px]">{project.summary}</p>
            </Reveal>
            <Reveal y={20} delay={0.45}>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-grey-light">{t.work.resultsLabel}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.bullets.map((bullet) => (
                  <li key={bullet} className="rounded-pill border border-white/15 px-4 py-2 text-[13px] text-white/85">
                    {bullet}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
        <div className="mt-[clamp(40px,8vh,96px)]">
          <ParallaxMedia
            src={project.hero}
            alt={project.title}
            priority
            className="h-[48vh] min-h-[300px] tb:h-[60vh] dk:h-[calc(var(--screen-h)*0.82)]"
          />
        </div>
      </section>

      {/* the story */}
      <section className="section section-gap">
        <div className="container">
          <Chapter number="01" label={labels.intro} text={project.body.intro} />
          <Chapter number="02" label={labels.goals} text={project.body.goals} bullets={project.body.goalsBullets} />
        </div>
        <div className="my-10 dk:my-16">
          <ParallaxMedia
            src={project.midImage}
            alt=""
            className="h-[44vh] min-h-[280px] tb:h-[56vh] dk:h-[calc(var(--screen-h)*0.72)]"
          />
        </div>
        <div className="container">
          <Chapter number="03" label={labels.solution} text={project.body.solution} bullets={project.body.solutionBullets} />
        </div>
      </section>

      {/* pull quote */}
      <section className="section section-gap">
        <div className="container">
          <BandReveal className="w-fit">
            <blockquote className="max-w-[24ch] font-display text-[clamp(30px,4.4vw,72px)] font-semibold leading-[1.08] tracking-[-0.04em] text-white">
              <span className="text-green">{lang === 'fr' ? '«' : '“'}</span>
              {lang === 'fr' ? ' ' : ''}
              {project.body.pullQuote}
              {lang === 'fr' ? ' ' : ''}
              <span className="text-green">{lang === 'fr' ? '»' : '”'}</span>
            </blockquote>
          </BandReveal>
        </div>
      </section>

      {/* the client's words */}
      <section className="section section-gap">
        <div className="container">
          <Reveal y={32}>
            <figure className="grid overflow-hidden rounded-card border border-white/[0.08] bg-[#111] dk:grid-cols-[5fr_7fr]">
              <div className="relative h-60 tb:h-80 dk:h-auto dk:min-h-[420px]">
                <ClipReveal>
                  <Image src={project.avatar} {...blurProps(project.avatar)} alt="" fill sizes="(max-width: 991px) 100vw, 42vw" className="object-cover" />
                </ClipReveal>
              </div>
              <div className="flex flex-col justify-between gap-10 p-6 tb:p-10 dk:p-12">
                <blockquote className="text-[clamp(19px,1.7vw,26px)] leading-[1.55] text-white/80">
                  {quote(project.testimonial.quote)}
                </blockquote>
                <figcaption>
                  <p className="text-[17px] font-semibold text-white">{project.testimonial.name}</p>
                  <p className="mt-1 text-[14px] text-grey-light">{project.testimonial.role}</p>
                </figcaption>
              </div>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* next case study */}
      <section className="section section-gap">
        <div className="container">
          <Link
            href={href(lang, `/work/${next.slug}`)}
            className="group/slide relative flex h-[clamp(420px,62vh,640px)] flex-col justify-end overflow-hidden rounded-card bg-ink p-6 tb:p-10 dk:h-[calc(var(--screen-h)*0.7)] dk:p-14"
          >
            <ClipReveal>
              <Image
                src={next.thumb}
                {...blurProps(next.thumb)}
                alt=""
                fill
                sizes="100vw"
                className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/slide:scale-[1.05]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
            </ClipReveal>
            <div className="relative">
              <Reveal y={20} delay={0.4}>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <span className="whitespace-nowrap text-white/80">{t.work.nextProject}</span>
                  <span className="h-px w-8 bg-white/30" />
                  <span className="whitespace-nowrap text-green">{next.sector}</span>
                </p>
              </Reveal>
              <Reveal y={20} delay={0.5}>
                <h2 className="mt-4 max-w-[24ch] font-display text-[clamp(28px,3.6vw,60px)] font-semibold leading-[1.04] tracking-[-0.04em] text-white">
                  {next.title}
                </h2>
              </Reveal>
              <Reveal y={20} delay={0.6}>
                <ArrowButton size="md" className="mt-8">
                  {t.work.viewProject}
                </ArrowButton>
              </Reveal>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}
