'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring, type Variants } from 'framer-motion';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import ParallaxMedia from '@/components/ui/ParallaxMedia';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { processImages } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* the text of a step comes in from the rail's side, its lines one after another */
const textBlock: Variants = {
  hidden: (side: number) => ({ opacity: 0, x: side * 40 }),
  shown: { opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE, staggerChildren: 0.1, delayChildren: 0.1 } },
};
const textLine: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
const digits: Variants = {
  hidden: { y: '105%' },
  shown: { y: 0, transition: { duration: 1, ease: EASE } },
};

/**
 * "How it works" on the home page: the steps one under the other, each its
 * text on one side and a photo on the other, swapping sides from one step to
 * the next. From 768px a rail runs down the middle and fills green as the
 * page scrolls (its tip held 60% down the screen); each step's marker turns
 * green as the tip passes it. Photos wipe open and drift (<ParallaxMedia>);
 * the text slides in from the rail's side, its number rising out of a mask.
 * Below 768px each step stacks, photo first. One button to book the first
 * call closes the section.
 */
export default function HowItWorks({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const { title, intro } = t.home.process;
  const steps = t.process;

  const list = useRef<HTMLOListElement>(null);
  const markers = useRef<number[]>([]);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 60%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const [reached, setReached] = useState(0);

  /* where each marker sits along the rail, as a fraction of its length */
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const h = el.offsetHeight || 1;
      markers.current = Array.from(el.querySelectorAll<HTMLElement>('[data-step]')).map(
        (li) => (li.offsetTop + li.offsetHeight / 2) / h,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setReached(markers.current.filter((m) => p >= m).length);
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

        {/* clipped sideways: the text slides in from beyond its column */}
        <ol ref={list} className="relative mt-14 flex flex-col gap-[clamp(72px,12vh,150px)] overflow-x-clip dk:mt-24">
          <span aria-hidden className="absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-white/10 tb:block">
            <motion.span style={{ scaleY: fill }} className="absolute inset-0 origin-top bg-green" />
          </span>

          {steps.map((step, i) => {
            /* even steps: text on the left, photo on the right; odd steps the other way round */
            const textLeft = i % 2 === 0;
            return (
              <li key={step.number} data-step className="relative grid items-center gap-8 tb:grid-cols-2 tb:gap-[clamp(64px,9vw,180px)]">
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-1/2 top-1/2 hidden h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 border transition-colors duration-500 tb:block',
                    i < reached ? 'border-green bg-green' : 'border-white/30 bg-jet',
                  )}
                />

                <ParallaxMedia
                  src={processImages[i % processImages.length]}
                  alt=""
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="aspect-[4/3] tb:aspect-[4/5] dk:aspect-[5/4]"
                />

                <motion.div
                  custom={textLeft ? -1 : 1}
                  variants={textBlock}
                  initial="hidden"
                  whileInView="shown"
                  viewport={{ once: true, amount: 0.4 }}
                  className={cn(textLeft && 'tb:order-first')}
                >
                  <span className="block overflow-hidden">
                    <motion.span
                      variants={digits}
                      className="block font-display text-[clamp(56px,6vw,104px)] font-semibold leading-none tracking-[-0.05em] text-white/15"
                    >
                      {step.number}
                    </motion.span>
                  </span>
                  <motion.h3
                    variants={textLine}
                    className="mt-5 max-w-[16ch] font-display text-[clamp(26px,2.8vw,44px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
                  >
                    {step.title}
                  </motion.h3>
                  <motion.p variants={textLine} className="mt-5 max-w-[460px] text-[16px] leading-[1.65] text-grey-light tb:text-[17px]">
                    {step.body}
                  </motion.p>
                </motion.div>
              </li>
            );
          })}
        </ol>

        <Reveal y={20} className="mt-16 flex tb:justify-center dk:mt-24">
          <ArrowButton href={`${href(lang, '/contact')}#reserver`}>{steps[0].cta}</ArrowButton>
        </Reveal>
      </div>
    </section>
  );
}
