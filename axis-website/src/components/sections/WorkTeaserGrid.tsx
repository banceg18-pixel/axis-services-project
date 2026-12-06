import ShowcaseCard from '@/components/cards/ShowcaseCard';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import TextLink from '@/components/ui/TextLink';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { getCaseStudies } from '@/lib/caseStudies';
import { href } from '@/lib/href';

/**
 * The case studies as three photo cards side by side (stacked below 992px),
 * under a title with a link to the full work page — closes /services.
 */
export default function WorkTeaserGrid({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const projects = getCaseStudies(lang);

  return (
    <section className="section section-gap">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <BandReveal className="w-fit">
            <h2>{t.home.work.title}</h2>
          </BandReveal>
          <Reveal y={16} delay={0.2}>
            <TextLink href={href(lang, '/work')}>{t.work.allWork}</TextLink>
          </Reveal>
        </div>
        <div className="mt-10 grid gap-4 dk:mt-14 dk:grid-cols-3">
          {projects.map((project, i) => (
            <div key={project.slug} className="h-[clamp(480px,70vh,640px)] tb:h-[560px] dk:h-[calc(var(--screen-h)*0.72)] dk:min-h-[520px]">
              <ShowcaseCard
                project={project}
                lang={lang}
                learnMoreLabel={t.work.viewProject}
                delay={i * 0.12}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
