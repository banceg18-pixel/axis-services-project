'use client';

import { useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent, type Content } from '@/content';
import { keyFigureVisuals } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';

type Stat = Content['stats'][number];

const pad = (n: number) => String(n).padStart(2, '0');
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
/* the illustrations play once the card is well inside the screen */
const IN_VIEW = { once: true, amount: 0.6 } as const;

/** < 30 days: four weekly segments filling in turn, a "v1" tag where the fill stops */
function TimelineVisual() {
  const fills = [1, 1, 1, 0.45];
  return (
    <div className="w-full">
      <div className="relative mb-3 h-6">
        <motion.span
          className="absolute -translate-x-1/2 rounded-full bg-green px-2 py-[2px] font-mono text-[11px] font-medium text-jet"
          style={{ left: '86%' }}
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={IN_VIEW}
          transition={{ duration: 0.6, ease: EASE, delay: 1.2 }}
        >
          v1
        </motion.span>
      </div>
      <div className="flex gap-[6px]">
        {fills.map((fill, i) => (
          <span key={i} className="relative h-[6px] flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.span
              className="absolute inset-y-0 left-0 origin-left rounded-full bg-green"
              style={{ width: `${fill * 100}%` }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={IN_VIEW}
              transition={{ duration: 0.45, ease: 'linear', delay: 0.3 + i * 0.3 }}
            />
          </span>
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-grey-light">
        <span>0</span>
        <span>10</span>
        <span>20</span>
        <span>30</span>
      </div>
    </div>
  );
}

/** 30 min: a clock face whose arc and hand sweep round to the half hour */
function ClockVisual() {
  return (
    <svg viewBox="0 0 120 120" className="h-[clamp(104px,9vw,136px)] w-auto" aria-hidden>
      <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="60"
          y1="20"
          x2="60"
          y2={i % 3 === 0 ? 27 : 24}
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${i * 30} 60 60)`}
        />
      ))}
      <motion.circle
        cx="60"
        cy="60"
        r="50"
        fill="none"
        stroke="#94b858"
        strokeWidth="8"
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 0.5 }}
        viewport={IN_VIEW}
        transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
      />
      {/* the invisible disc makes the group turn about the clock's centre */}
      <motion.g
        initial={{ rotate: 0 }}
        whileInView={{ rotate: 180 }}
        viewport={IN_VIEW}
        transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
      >
        <circle cx="60" cy="60" r="50" fill="transparent" />
        <line x1="60" y1="60" x2="60" y2="30" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
      <circle cx="60" cy="60" r="4.5" fill="#fff" />
    </svg>
  );
}

/** 5–200: company sizes from 1 to 500+ as rising bars, the 5–200 band in green */
function RangeVisual() {
  const sizes = [1, 2, 5, 10, 20, 35, 50, 80, 120, 160, 200, 300, 500];
  return (
    <div className="w-full">
      <div className="flex h-[clamp(92px,8vw,124px)] items-end gap-[5px]">
        {sizes.map((size, i) => (
          <motion.span
            key={size}
            className={cn(
              'block flex-1 origin-bottom rounded-[2px]',
              size >= 5 && size <= 200 ? 'bg-green' : 'bg-white/10',
            )}
            style={{ height: `${18 + (82 * Math.log(size + 1)) / Math.log(501)}%` }}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={IN_VIEW}
            transition={{ duration: 0.8, ease: EASE, delay: 0.25 + i * 0.05 }}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-grey-light">
        <span>1</span>
        <span>500+</span>
      </div>
    </div>
  );
}

const visuals = { timeline: TimelineVisual, clock: ClockVisual, range: RangeVisual };

/**
 * A key figure that turns over to explain itself. Front: its number, an
 * illustration of the figure that plays as the card comes into view, then
 * the figure set large with its label and a line of context. Back (green):
 * how we deliver on it, in three points. It turns on hover where hovering
 * exists, on tap otherwise, and on keyboard focus.
 */
function FlipCard({ stat, index }: { stat: Stat; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const Visual = visuals[keyFigureVisuals[index] ?? 'timeline'];
  /* hover devices flip on hover; a click there would pin the card turned */
  const toggle = () => {
    if (!window.matchMedia('(hover: hover)').matches) setFlipped((f) => !f);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        setFlipped((f) => !f);
      }}
      className="group/flip h-full cursor-pointer [perspective:1800px] focus-visible:outline-offset-4"
    >
      <div
        className={cn(
          'relative h-full min-h-[440px] w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d]',
          /* written out in full so Tailwind generates them */
          '[@media(hover:hover)]:group-hover/flip:[transform:rotateY(180deg)] group-focus-visible/flip:[transform:rotateY(180deg)]',
          flipped && '[transform:rotateY(180deg)]',
        )}
      >
        {/* front */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-card border border-white/[0.07] bg-gradient-to-b from-[#171717] to-[#0d0d0d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] [backface-visibility:hidden] dk:p-8">
          <span className="label !text-grey-light/60">{pad(index + 1)}</span>

          <div className="flex flex-1 items-center justify-center py-8">
            <Visual />
          </div>

          <div>
            <p className="font-display text-[clamp(44px,3.6vw,60px)] font-semibold leading-[0.95] tracking-[-0.04em] text-white">
              {stat.value}
            </p>
            <p className="mt-2 text-body text-white">{stat.label}</p>
            <p className="mt-4 text-body text-grey-light">{stat.body}</p>
          </div>
        </div>

        {/* back */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-card bg-green p-6 text-jet [backface-visibility:hidden] [transform:rotateY(180deg)] dk:p-8">
          <div className="flex items-center justify-between">
            <span className="label !text-jet/70">{pad(index + 1)}</span>
            <span className="font-display text-[18px] font-semibold tracking-[-0.02em]">{stat.value}</span>
          </div>
          <div>
            <h3 className="font-display text-[clamp(24px,2vw,30px)] font-semibold leading-[1.1] tracking-[-0.03em] text-jet">
              {stat.details.title}
            </h3>
            <ul className="mt-5 flex flex-col gap-3">
              {stat.details.points.map((point) => (
                <li key={point} className="flex gap-3 text-body font-medium leading-[1.45]">
                  <span aria-hidden className="mt-[7px] block h-[6px] w-[6px] shrink-0 bg-jet" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Rises a card from below the screen as the section's scroll `progress`
 * goes through its own slice — later for each card — smoothed by a spring so
 * a notched wheel still gives a fluid motion.
 */
function RisingCard({ progress, index, children }: { progress: MotionValue<number>; index: number; children: ReactNode }) {
  const t = useTransform(progress, [0.2 + index * 0.13, 0.5 + index * 0.13], [0, 1], { clamp: true });
  const eased = useSpring(t, { stiffness: 110, damping: 24, mass: 0.5 });
  const y = useTransform(eased, (v) => `${(1 - v) * 110}vh`);
  const opacity = useTransform(eased, [0, 0.3], [0, 1]);

  return (
    <motion.div style={{ y, opacity }} className="h-full">
      {children}
    </motion.div>
  );
}

/**
 * "A method built for speed" — the title on its own line, uncovered by the
 * white-and-green band as it comes into view, the three figure cards below
 * it. On desktop the block pins under the navbar, filling the screen, while
 * the cards rise in one after another with the scroll. Below that the cards
 * simply stack and reveal.
 */
export default function KeyFigures({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const track = useRef<HTMLDivElement>(null);
  /* 0 as the section starts to show, 1 at the end of the pinned stretch */
  const { scrollYProgress } = useScroll({ target: track, offset: ['start end', 'end end'] });

  const title = (
    <BandReveal className="self-start">
      <h2>{t.home.stats.title}</h2>
    </BandReveal>
  );

  return (
    <section className="section section-gap">
      <div className="container">
        {/* desktop: pinned cascade */}
        <div ref={track} className="relative hidden h-[calc(var(--screen-h)*2.2)] dk:block">
          <div className="sticky top-[var(--nav-h)] flex h-[calc(var(--screen-h)-var(--nav-h))] flex-col overflow-hidden py-[6vh]">
            {title}
            <div className="mt-[5vh] grid min-h-0 flex-1 grid-cols-3 gap-5">
              {t.stats.map((stat, i) => (
                <RisingCard key={stat.label} progress={scrollYProgress} index={i}>
                  <FlipCard stat={stat} index={i} />
                </RisingCard>
              ))}
            </div>
          </div>
        </div>

        {/* below desktop: stacked */}
        <div className="flex flex-col gap-10 dk:hidden">
          {title}
          <div className="grid gap-5 tb:grid-cols-3">
            {t.stats.map((stat, i) => (
              <Reveal key={stat.label} y={60} delay={0.15 + i * 0.12} className="h-full">
                <FlipCard stat={stat} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
