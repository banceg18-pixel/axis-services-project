'use client';

import Image from 'next/image';
import { useState } from 'react';
import BandReveal from '@/components/ui/BandReveal';
import ClipReveal from '@/components/ui/ClipReveal';
import { getContent } from '@/content';
import { servicePillars as pillarAssets } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { blurProps } from '@/lib/blur';

/**
 * "How we work" — three principles as photo panels. Desktop: side by side
 * across most of the screen's height, one open at a time — the open panel
 * widens and its text rises in; hovering or focusing another opens it. The
 * title and text keep a fixed measure, so nothing reflows while a panel
 * grows (a closed panel simply clips its hidden text).
 * Below 992px they stack, each with its text showing.
 */
export default function ServicePillars({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const pillars = t.services.pillars.map((p, i) => ({ ...p, image: pillarAssets[i].image }));
  const [open, setOpen] = useState(0);

  return (
    <section className="section section-gap">
      <div className="container">
        <BandReveal className="w-fit">
          <h2>{t.services.pillarsTitle}</h2>
        </BandReveal>

        <div className="mt-10 flex flex-col gap-3 dk:mt-14 dk:h-[calc(var(--screen-h)*0.72)] dk:min-h-[520px] dk:flex-row">
          {pillars.map((p, i) => {
            const isOpen = i === open;
            return (
              <article
                key={p.title}
                tabIndex={0}
                onMouseEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                className={cn(
                  'group relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-card bg-ink p-6 outline-none focus-visible:ring-1 focus-visible:ring-green tb:min-h-[460px] tb:p-8 dk:min-h-0 dk:min-w-0 dk:p-[clamp(24px,2.8vw,40px)]',
                  'transition-[flex-grow] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]',
                  isOpen ? 'dk:flex-[2.1]' : 'dk:flex-1',
                )}
              >
                <ClipReveal delay={i * 0.12}>
                  <Image
                    src={p.image}
                    {...blurProps(p.image)}
                    alt=""
                    fill
                    sizes="(max-width: 991px) 100vw, 50vw"
                    className={cn(
                      'object-cover transition-[transform,filter] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isOpen ? 'dk:scale-100 dk:brightness-100' : 'dk:scale-[1.06] dk:brightness-[0.6]',
                    )}
                  />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                </ClipReveal>

                <span className="absolute left-6 top-6 font-mono text-[12px] text-white/70 tb:left-8 tb:top-8 dk:left-10 dk:top-10">
                  <span className={cn('transition-colors duration-500', isOpen && 'dk:text-green')}>0{i + 1}</span>
                </span>

                <div className="relative">
                  <h3 className="font-display text-[clamp(24px,2.3vw,38px)] font-semibold leading-[1.08] tracking-[-0.03em] text-white dk:max-w-[12ch]">
                    {p.title}
                  </h3>
                  <p
                    className={cn(
                      'mt-3 max-w-[460px] text-[16px] leading-[1.6] text-white/80 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dk:w-[min(420px,30vw)] dk:max-w-none',
                      isOpen ? 'dk:translate-y-0 dk:opacity-100 dk:delay-200' : 'dk:translate-y-4 dk:opacity-0',
                    )}
                  >
                    {p.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
