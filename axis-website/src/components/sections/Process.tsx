'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';

/**
 * The four steps of working together ("how it works" on the home page, "our
 * method" on /about) on a rail that draws itself as the section scrolls by
 * (across the top of four columns on desktop, down the left of the stacked
 * steps below 992px); each step's marker turns green once the rail reaches
 * it. One button to book the first call closes the section.
 */
export default function Process({ lang, title, intro }: { lang: Locale; title: string; intro: string }) {
  const t = getContent(lang);
  const steps = t.process;
  const rail = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: rail, offset: ['start 80%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const [reached, setReached] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setReached(Math.min(steps.length, Math.floor(p * (steps.length - 1) + 1.0001)));
  });

  return (
    <section className="section section-gap">
      <div className="container">
        <div className="flex flex-col gap-5 dk:flex-row dk:items-end dk:justify-between">
          <BandReveal className="w-fit">
            <h2>{title}</h2>
          </BandReveal>
          <Reveal y={20} delay={0.2}>
            <p className="max-w-[420px] text-[16px] leading-[1.6] text-grey-light">{intro}</p>
          </Reveal>
        </div>

        <div ref={rail} className="relative mt-14 dk:mt-20">
          {/* the rail: across on desktop, down the left below */}
          <span aria-hidden className="absolute left-[5px] top-2 bottom-2 w-px bg-white/10 dk:hidden">
            <motion.span style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-green" />
          </span>
          <span aria-hidden className="absolute left-0 right-0 top-[5px] hidden h-px bg-white/10 dk:block">
            <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-green" />
          </span>

          <ol className="grid gap-12 dk:grid-cols-4 dk:gap-10">
            {steps.map((step, i) => (
              <li key={step.number} className="relative pl-10 dk:pl-0 dk:pt-12">
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-0 top-1 h-[11px] w-[11px] border transition-colors duration-500 dk:top-0',
                    i < reached ? 'border-green bg-green' : 'border-white/30 bg-jet',
                  )}
                />
                <Reveal y={24} delay={0.08 * i}>
                  <span className="font-display text-[clamp(48px,4.6vw,76px)] font-semibold leading-none tracking-[-0.05em] text-white/15">
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.03em] text-white dk:text-[clamp(20px,1.6vw,26px)]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-grey-light">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal y={20} className="mt-14 dk:mt-20">
          <ArrowButton href={`${href(lang, '/contact')}#reserver`}>{steps[0].cta}</ArrowButton>
        </Reveal>
      </div>
    </section>
  );
}
