'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import BandReveal from '@/components/ui/BandReveal';
import ParallaxMedia from '@/components/ui/ParallaxMedia';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { milestones as milestoneAssets } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';

/**
 * "Our approach, still evolving". Desktop: on the left, pinned while the
 * section scrolls, the title, its intro and an index of the four milestones —
 * the one being read lights up and a green rule fills down beside them; on
 * the right, the milestones themselves, each a photo (wiped open, drifting
 * with the scroll) over its number, title and text. Below 992px the index
 * goes and the milestones simply follow the title.
 */
export default function Timeline({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const { milestonesIntro } = t.about;
  const milestones = t.about.milestones.map((m, i) => ({ ...m, image: milestoneAssets[i].image }));

  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 55%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  /* the milestone crossing the middle of the screen is the one being read */
  useEffect(() => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>('[data-milestone]') ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.milestone));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section section-gap">
      <div className="container grid gap-12 dk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] dk:gap-[clamp(48px,6vw,120px)]">
        <div>
          <div className="dk:sticky dk:top-[12vh]">
            <BandReveal className="w-fit">
              <h2 className="max-w-[12ch]">{milestonesIntro.title}</h2>
            </BandReveal>
            <Reveal y={20} delay={0.2}>
              <p className="mt-5 max-w-[420px] text-[16px] leading-[1.6] text-grey-light">{milestonesIntro.body}</p>
            </Reveal>

            <Reveal y={20} delay={0.3} className="relative mt-12 hidden pl-6 dk:block">
              <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-white/10">
                <motion.span style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-green" />
              </span>
              <ol className="flex flex-col gap-4">
                {milestones.map((m, i) => (
                  <li
                    key={m.tag}
                    className={cn(
                      'flex items-baseline gap-4 transition-colors duration-500',
                      i === active ? 'text-white' : 'text-white/35',
                    )}
                  >
                    <span className={cn('font-mono text-[12px] transition-colors duration-500', i === active && 'text-green')}>
                      {m.tag}
                    </span>
                    <span className="text-[18px]">{m.title}</span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>

        <div ref={list} className="flex flex-col gap-16 dk:gap-[18vh] dk:pb-[8vh]">
          {milestones.map((m, i) => (
            <article key={m.tag} data-milestone={i}>
              <ParallaxMedia
                src={m.image}
                alt={m.title}
                sizes="(max-width: 991px) 100vw, 55vw"
                className="aspect-[4/3] tb:aspect-[16/10]"
              />
              <Reveal y={24} className="mt-6 grid gap-3 tb:grid-cols-[auto_1fr] tb:gap-x-8 dk:mt-8">
                <span className="font-display text-[clamp(44px,4.4vw,72px)] font-semibold leading-none tracking-[-0.05em] text-green">
                  {m.tag}
                </span>
                <div>
                  <h3 className="font-display text-[clamp(22px,2vw,32px)] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
                    {m.title}
                  </h3>
                  <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-grey-light">{m.body}</p>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
