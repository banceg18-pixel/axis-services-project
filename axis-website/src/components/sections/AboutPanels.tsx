import ArrowButton from '@/components/ui/ArrowButton';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';

/**
 * /about, after the opener: what we saw, what we do about it, and the figure
 * that proves it — three cells of one hairline grid (stacked below 992px),
 * each rising in shortly after the previous one. The figure is set large in
 * green, with a link to the services.
 */
export default function AboutPanels({ lang }: { lang: Locale }) {
  const p = getContent(lang).about.panels;
  const statements = [
    { number: '01', label: p.problemLabel, text: p.problem },
    { number: '02', label: p.proofLabel, text: p.proof },
  ];

  return (
    <section className="section section-gap">
      <div className="container">
        <div className="grid gap-px overflow-hidden rounded-card border border-white/[0.08] bg-white/[0.08] dk:grid-cols-[1fr_1fr_1.2fr]">
          {statements.map((s, i) => (
            <div key={s.number} className="bg-jet p-6 tb:p-10 dk:min-h-[440px] dk:p-[clamp(28px,2.8vw,40px)]">
              <Reveal y={24} delay={i * 0.12} className="flex h-full flex-col justify-between gap-10">
                <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.08em] text-grey-light">
                  <span className="text-green">{s.number}</span>
                  {s.label}
                </p>
                <p className="font-display text-[clamp(22px,1.9vw,30px)] font-medium leading-[1.25] tracking-[-0.02em] text-white">
                  {s.text}
                </p>
              </Reveal>
            </div>
          ))}

          <div className="bg-[#111] p-6 tb:p-10 dk:min-h-[440px] dk:p-[clamp(28px,2.8vw,40px)]">
            <Reveal y={24} delay={0.24} className="flex h-full flex-col justify-between gap-10">
              <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-grey-light">
                <span className="text-green">03</span>
              </p>
              <div>
                <p className="whitespace-nowrap font-display text-[clamp(40px,5vw,96px)] font-semibold leading-none tracking-[-0.05em] text-green">
                  {p.statValue}
                </p>
                <p className="mt-3 text-[17px] text-white">{p.statLabel}</p>
                <ArrowButton href={href(lang, '/services')} size="md" className="mt-8">
                  {p.statCta}
                </ArrowButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
