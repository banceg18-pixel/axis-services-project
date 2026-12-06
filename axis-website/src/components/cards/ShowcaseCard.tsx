import Image from 'next/image';
import Link from 'next/link';
import ArrowButton from '@/components/ui/ArrowButton';
import ClipReveal from '@/components/ui/ClipReveal';
import Reveal from '@/components/ui/Reveal';
import type { CaseStudy } from '@/lib/caseStudies';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

/**
 * A case study as a full-bleed photo card for the home showcase: sector,
 * title, summary and a button over a dark gradient at the bottom. It comes
 * in when scrolled to — the photo wiped open from the bottom, then the copy
 * rising line by line — and on hover the photo slowly zooms while the button
 * plays its green sweep.
 */
export default function ShowcaseCard({
  project,
  lang,
  learnMoreLabel,
  delay = 0,
}: {
  project: CaseStudy;
  lang: Locale;
  learnMoreLabel: string;
  delay?: number;
}) {
  return (
    <Link
      href={href(lang, `/work/${project.slug}`)}
      className="group/slide relative flex h-full min-h-[480px] flex-col justify-end overflow-hidden rounded-card bg-ink p-6 dk:min-h-0 dk:p-10"
    >
      <ClipReveal delay={delay}>
        <Image
          src={project.thumb}
          {...blurProps(project.thumb)}
          alt=""
          fill
          sizes="(max-width: 991px) 100vw, 60vw"
          className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/slide:scale-[1.05]"
        />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/5" />
      </ClipReveal>

      <div className="relative max-w-[600px]">
        <Reveal y={24} delay={delay + 0.45}>
          <span className="label !text-green">{project.sector}</span>
        </Reveal>
        <Reveal y={24} delay={delay + 0.55}>
          <h3 className="mt-3 font-display text-[clamp(24px,2.3vw,38px)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
            {project.title}
          </h3>
        </Reveal>
        <Reveal y={24} delay={delay + 0.65}>
          <p className="mt-4 max-w-[520px] text-body text-grey-light">{project.summary}</p>
        </Reveal>
        <Reveal y={24} delay={delay + 0.75}>
          <ArrowButton size="md" className="mt-6 dk:mt-8">
            {learnMoreLabel}
          </ArrowButton>
        </Reveal>
      </div>
    </Link>
  );
}
