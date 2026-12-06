'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import ArrowButton from '@/components/ui/ArrowButton';
import ClipReveal from '@/components/ui/ClipReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { industries as industryAssets } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

type Panel = { title: string; body: string; image: string; href: string };

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * One industry: the photo runs the full height of the strip with the copy
 * beside it — below 992px the copy sits over the photo instead, on a dark
 * gradient, so the photo keeps the whole panel. On hover the photo slowly
 * zooms and brightens while a green rule draws across the top of the copy.
 */
function Panel({ item, index, learnMore }: { item: Panel; index: number; learnMore: string }) {
  return (
    <article className="group relative flex h-full w-[calc(100vw-var(--gutter)*2)] shrink-0 flex-col justify-end overflow-hidden rounded-card dk:grid dk:w-[min(1080px,76vw)] dk:grid-cols-[1.35fr_1fr] dk:gap-12 dk:overflow-visible dk:rounded-none">
      <div className="absolute inset-0 overflow-hidden rounded-card bg-ink dk:relative dk:inset-auto dk:h-full">
        <ClipReveal>
          <Image
            src={item.image}
            {...blurProps(item.image)}
            alt={item.title}
            fill
            sizes="(max-width: 991px) 100vw, 620px"
            className="object-cover brightness-[0.82] transition-[transform,filter] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] group-hover:brightness-100"
          />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent dk:hidden" />
        </ClipReveal>
      </div>

      <div className="relative flex shrink-0 flex-col p-5 tb:p-8 dk:h-full dk:justify-between dk:p-0 dk:py-2">
        <div className="hidden dk:block">
          <span className="label text-grey-light">{pad(index + 1)}</span>
          <span aria-hidden className="relative mt-4 block h-px overflow-hidden bg-white/10">
            <span className="absolute inset-0 origin-left scale-x-0 bg-green transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-x-100" />
          </span>
        </div>
        <div>
          <h3 className="font-display text-[22px] font-semibold leading-[1.1] tracking-[-0.03em] text-white dk:text-[clamp(26px,2.3vw,36px)]">
            {item.title}
          </h3>
          <p className="mt-3 max-w-[420px] text-body text-grey-light dk:mt-4">{item.body}</p>
          <ArrowButton href={item.href} size="md" className="mt-5 dk:mt-8">
            {learnMore}
          </ArrowButton>
        </div>
      </div>
    </article>
  );
}

/**
 * "Built for companies with 5 to 200 employees".
 *
 * The block pins under the navbar, filling 85% of the screen, and the panels
 * slide left as the page scrolls — eased by a spring so the motion stays
 * smooth even with a notched wheel. A progress rule follows along. The
 * scroll distance is measured from the DOM so it stays exact across
 * breakpoints.
 */
export default function IndustriesCarousel({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const items: Panel[] = t.industries.map((ind, i) => ({
    ...ind,
    image: industryAssets[i].image,
    href: href(lang, industryAssets[i].href),
  }));

  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  /* a motion value rather than state, so the scroll transform always reads the latest */
  const travel = useMotionValue(0);
  const [trackHeight, setTrackHeight] = useState<string>('300vh');

  useEffect(() => {
    const measure = () => {
      const el = strip.current;
      if (!el || el.children.length < 2) return;
      const pitch = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
      const distance = pitch * (items.length - 1);
      travel.set(distance);
      /* one screen to pin + the slide, with a short hold at each end */
      setTrackHeight(`${window.innerHeight + distance * 1.15}px`);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items.length, travel]);

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const progress = useTransform(scrollYProgress, [0.07, 0.93], [0, 1], { clamp: true });
  const x = useSpring(
    useTransform([progress, travel], ([p, distance]: number[]) => -p * distance),
    { stiffness: 140, damping: 30, mass: 0.5 },
  );
  const bar = useSpring(progress, { stiffness: 140, damping: 30, mass: 0.5 });


  return (
    <section data-snap="top" className="section-gap">
      <div ref={track} style={{ height: trackHeight }}>
        <div className="sticky top-0 h-[var(--screen-h)] overflow-hidden pt-[var(--nav-h)]">
          <div className="flex h-[calc(var(--screen-h)*0.85)] flex-col px-[var(--gutter)] pt-6 dk:pt-[4vh]">
            <div className="flex shrink-0 flex-col gap-5 dk:flex-row dk:items-end dk:justify-between dk:gap-10">
              <Reveal className="max-w-[880px]">
                <h2>{t.home.industries.title}</h2>
              </Reveal>
              <Reveal delay={0.1} className="shrink-0 dk:pb-2">
                <span aria-hidden className="relative block h-px w-24 overflow-hidden bg-white/15 dk:w-40">
                  <motion.span style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-green" />
                </span>
              </Reveal>
            </div>

            <motion.div
              ref={strip}
              style={{ x }}
              className="mt-6 flex min-h-0 flex-1 gap-[15px] tb:gap-10 dk:mt-[5vh] dk:gap-[72px]"
            >
              {items.map((item, i) => (
                <Panel
                  key={item.title}
                  item={item}
                  index={i}
                  learnMore={t.services.workTeaserLearnMore}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
