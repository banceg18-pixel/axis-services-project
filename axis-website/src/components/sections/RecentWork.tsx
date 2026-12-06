import ShowcaseCard from '@/components/cards/ShowcaseCard';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import TextLink from '@/components/ui/TextLink';
import { getContent } from '@/content';
import type { CaseStudy } from '@/lib/caseStudies';
import { getCaseStudies } from '@/lib/caseStudies';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';

/**
 * The home showcase: an introductory sentence (uncovered by the
 * white-and-green band), then two rows three quarters of the screen tall —
 * with the sentence, the first fills the screen under the navbar —
 * alternating 7/5 then 5/7: the first two case studies, then a
 * call-to-action panel beside the third. Every piece comes in as it is
 * scrolled to.
 */
function Showcase({ lang, list }: { lang: Locale; list: CaseStudy[] }) {
  const t = getContent(lang);
  const [first, second, third] = list;
  const { intro, highlight, next } = t.home.work;
  const introAt = intro.indexOf(highlight);
  const at = next.title.indexOf(next.highlight);
  const learnMoreLabel = t.services.workTeaserLearnMore;

  return (
    <div className="flex flex-col gap-5">
      {/* 15% of the screen: with the first row (75%) it fills what the navbar leaves */}
      <div className="mb-5 dk:mb-0 dk:flex dk:h-[calc(var(--screen-h)*0.15-1.25rem)] dk:items-end dk:pb-[2vh]">
        <BandReveal className="max-w-[900px]">
          <p className="font-display text-[clamp(26px,2.4vw,40px)] font-semibold leading-[1.1] tracking-[-0.035em] text-white">
            {introAt === -1 ? (
              intro
            ) : (
              <>
                {intro.slice(0, introAt)}
                <span className="text-green">{highlight}</span>
                {intro.slice(introAt + highlight.length)}
              </>
            )}
          </p>
        </BandReveal>
      </div>

      <div className="grid grid-cols-1 gap-5 dk:h-[calc(var(--screen-h)*0.75)] dk:grid-cols-[7fr_5fr]">
        <ShowcaseCard project={first} lang={lang} learnMoreLabel={learnMoreLabel} />
        {second && <ShowcaseCard project={second} lang={lang} learnMoreLabel={learnMoreLabel} delay={0.15} />}
      </div>

      <div className="grid grid-cols-1 gap-5 dk:h-[calc(var(--screen-h)*0.75)] dk:grid-cols-[5fr_7fr]">
        {/* call to action: the next project could be theirs */}
        <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-card border border-white/[0.08] bg-[#111] p-6 dk:min-h-0 dk:p-10">
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-1/3 -left-1/4 h-3/4 w-3/4 rounded-full bg-green/[0.12] blur-3xl"
          />
          <span aria-hidden className="dot-texture pointer-events-none absolute inset-x-0 top-0 h-1/2" />
          <Reveal y={24} className="relative">
            <TextLink href={href(lang, '/work')}>{next.allWork}</TextLink>
          </Reveal>
          <div className="relative">
            <Reveal y={30} delay={0.1}>
              <p className="font-display text-[clamp(30px,3vw,48px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white">
                {at === -1 ? (
                  next.title
                ) : (
                  <>
                    {next.title.slice(0, at)}
                    <span className="text-green">{next.highlight}</span>
                    {next.title.slice(at + next.highlight.length)}
                  </>
                )}
              </p>
            </Reveal>
            <Reveal y={24} delay={0.2}>
              <p className="mt-4 max-w-[380px] text-body text-grey-light">{next.body}</p>
            </Reveal>
            <Reveal y={24} delay={0.3}>
              <ArrowButton href={`${href(lang, '/contact')}#reserver`} className="mt-8">
                {next.cta}
              </ArrowButton>
            </Reveal>
          </div>
        </div>
        {third && <ShowcaseCard project={third} lang={lang} learnMoreLabel={learnMoreLabel} delay={0.15} />}
      </div>
    </div>
  );
}

/** "Nos réalisations" on the home page — see `Showcase`. */
export default function RecentWork({ lang }: { lang: Locale }) {
  return (
    <section className="section section-gap">
      <div className="container">
        <Showcase lang={lang} list={getCaseStudies(lang)} />
      </div>
    </section>
  );
}
