import type { ReactNode } from 'react';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import Highlight from '@/components/ui/Highlight';
import ParallaxMedia from '@/components/ui/ParallaxMedia';
import Reveal from '@/components/ui/Reveal';

/**
 * Opener of the inner pages (about, services, work): a large statement uncovered by the home's white-and-green band with its key phrase
 * in green, then the intro and an optional button (with a short note under
 * it) side by side. `children` slot under them (e.g. quick links); an
 * optional photo follows, wiped open and drifting with the scroll. `compact`
 * sets a longer statement smaller.
 */
export default function PageIntro({
  title,
  highlight,
  body,
  cta,
  image,
  compact,
  children,
}: {
  title: string;
  highlight?: string;
  body: string;
  cta?: { label: string; href: string; note?: string };
  image?: { src: string; alt: string };
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="section pt-[clamp(40px,8vh,112px)]">
      <div className="container">
        <BandReveal className="w-fit">
          <h1
            className={
              compact
                ? 'max-w-[22ch] font-display text-[clamp(34px,5vw,80px)] font-semibold leading-[1.02] tracking-[-0.045em]'
                : 'max-w-[18ch] font-display text-[clamp(40px,7vw,112px)] font-semibold leading-[1] tracking-[-0.045em]'
            }
          >
            <Highlight text={title} highlight={highlight} />
          </h1>
        </BandReveal>
        <div className="mt-8 flex flex-col gap-8 tb:flex-row tb:items-end tb:justify-between dk:mt-12">
          <Reveal y={20} delay={0.35}>
            <p className="max-w-[540px] text-[16px] leading-[1.6] text-grey-light tb:text-[18px]">{body}</p>
          </Reveal>
          {cta && (
            <Reveal y={20} delay={0.45} className="shrink-0">
              <ArrowButton href={cta.href}>{cta.label}</ArrowButton>
              {cta.note && <p className="mt-3 text-[13px] text-white/45">{cta.note}</p>}
            </Reveal>
          )}
        </div>
        {children}
      </div>

      {image && (
        <div className="mt-[clamp(48px,9vh,112px)]">
          <ParallaxMedia
            src={image.src}
            alt={image.alt}
            priority
            className="h-[52vh] min-h-[320px] tb:h-[60vh] dk:h-[calc(var(--screen-h)*0.82)]"
          />
        </div>
      )}
    </section>
  );
}
