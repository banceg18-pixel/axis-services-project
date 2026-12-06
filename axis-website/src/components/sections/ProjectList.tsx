import Image from 'next/image';
import Link from 'next/link';
import ArrowButton from '@/components/ui/ArrowButton';
import ClipReveal from '@/components/ui/ClipReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { getCaseStudies } from '@/lib/caseStudies';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

/**
 * /work — every case study as a wide row: a large photo on one side (sides
 * alternate) and on the other its number, sector, title, summary, results
 * and a button. The whole row is one link: hovering it slowly zooms the
 * photo and plays the button's green sweep. Photo above text below 992px.
 */
export default function ProjectList({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const projects = getCaseStudies(lang);

  return (
    <section className="section mt-[clamp(64px,10vh,128px)]">
      <div className="container flex flex-col gap-20 dk:gap-[clamp(96px,14vh,160px)]">
        {projects.map((project, i) => (
          <Link
            key={project.slug}
            href={href(lang, `/work/${project.slug}`)}
            className="group/slide grid items-center gap-8 dk:grid-cols-12 dk:gap-[clamp(32px,4vw,72px)]"
          >
            <div
              className={cn(
                'relative aspect-[4/3] overflow-hidden rounded-card bg-ink tb:aspect-[16/10] dk:col-span-7 dk:aspect-auto dk:h-[calc(var(--screen-h)*0.72)] dk:min-h-[480px]',
                i % 2 === 1 && 'dk:order-2',
              )}
            >
              <ClipReveal>
                <Image
                  src={project.thumb}
                  {...blurProps(project.thumb)}
                  alt=""
                  fill
                  sizes="(max-width: 991px) 100vw, 58vw"
                  className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/slide:scale-[1.05]"
                />
              </ClipReveal>
            </div>

            <div className={cn('dk:col-span-5', i % 2 === 1 && 'dk:order-1')}>
              <Reveal y={24}>
                <p className="flex items-center gap-4 font-mono text-[12px] uppercase tracking-[0.08em]">
                  <span className="text-grey-light">0{i + 1}</span>
                  <span className="h-px w-8 bg-white/20" />
                  <span className="text-green">{project.sector}</span>
                </p>
              </Reveal>
              <Reveal y={24} delay={0.08}>
                <h2 className="mt-5 font-display text-[clamp(28px,3vw,48px)] font-semibold leading-[1.06] tracking-[-0.035em] text-white">
                  {project.title}
                </h2>
              </Reveal>
              <Reveal y={24} delay={0.16}>
                <p className="mt-5 max-w-[520px] text-[16px] leading-[1.6] text-grey-light">{project.summary}</p>
              </Reveal>
              <Reveal y={24} delay={0.24}>
                <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.08em] text-grey-light">{t.work.resultsLabel}</p>
                <ul className="mt-3 border-t border-white/10">
                  {project.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3 border-b border-white/10 py-3 text-[15px] text-white/90">
                      <span aria-hidden className="mt-[7px] h-[6px] w-[6px] shrink-0 bg-green" />
                      {bullet}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal y={24} delay={0.32}>
                <ArrowButton size="md" className="mt-8">
                  {t.work.viewProject}
                </ArrowButton>
              </Reveal>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
