'use client';

import Image from 'next/image';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { testimonialImages } from '@/data/site';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { blurProps } from '@/lib/blur';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function Stars() {
  return (
    <span className="flex gap-1" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="18" height="18" viewBox="0 0 20 20" className="fill-green">
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8L10 1.5z" />
        </svg>
      ))}
    </span>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden className={cn(flip && 'rotate-180')}>
      <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "They trusted us" — the title on the left (white-and-green band reveal),
 * then one wide card per testimonial: a photo of the client's kind of
 * workplace on the left, five stars, who said it and the quote, set large,
 * on the right. Dots and arrows switch between testimonials; the photo
 * cross-fades and the text slides over.
 */
export default function Testimonials({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const items = t.testimonials.map((item, i) => ({
    ...item,
    image: testimonialImages[i % testimonialImages.length],
  }));
  const [index, setIndex] = useState(0);
  const active = items[index];
  const step = (by: number) => setIndex((i) => (i + by + items.length) % items.length);
  const quote = lang === 'fr' ? `« ${active.quote} »` : `“${active.quote}”`;

  return (
    <section className="section section-gap">
      <div className="container">
        <BandReveal className="w-fit">
          <h2>{t.home.testimonials.title}</h2>
        </BandReveal>

        <Reveal y={40} delay={0.15} className="mt-10 dk:mt-12">
          <div className="grid overflow-hidden rounded-card border border-white/[0.08] bg-[#111] dk:h-[clamp(440px,56vh,560px)] dk:grid-cols-[5fr_7fr]">
            <div className="relative h-60 overflow-hidden tb:h-80 dk:h-full">
              <AnimatePresence initial={false}>
                <motion.div
                  key={active.image}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: EASE }}
                  className="absolute inset-0"
                >
                  <Image src={active.image} {...blurProps(active.image)} alt="" fill sizes="(max-width: 991px) 100vw, 42vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-col p-6 tb:p-10 dk:p-12">
              <div className="flex justify-end">
                <Stars />
              </div>

              <AnimatePresence mode="wait">
                <motion.figure
                  key={active.quote}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="my-8 dk:my-auto"
                >
                  <figcaption>
                    <p className="text-[17px] font-semibold text-white">{active.name}</p>
                    <p className="mt-1 text-[14px] text-grey-light">{active.role}</p>
                  </figcaption>
                  <blockquote className="mt-6 text-[clamp(19px,1.7vw,26px)] leading-[1.55] text-white/75">
                    {quote}
                  </blockquote>
                </motion.figure>
              </AnimatePresence>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {items.map((item, i) => (
                    <button
                      key={item.name}
                      type="button"
                      aria-label={`Show testimonial ${i + 1}`}
                      aria-current={i === index}
                      onClick={() => setIndex(i)}
                      className={cn(
                        'h-[6px] rounded-full transition-all duration-500 ease-strata',
                        i === index ? 'w-8 bg-green' : 'w-[6px] bg-white/25 hover:bg-white/50',
                      )}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  {[-1, 1].map((by) => (
                    <button
                      key={by}
                      type="button"
                      aria-label={by < 0 ? 'Previous testimonial' : 'Next testimonial'}
                      onClick={() => step(by)}
                      className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-colors duration-300 hover:border-green hover:bg-green hover:text-jet"
                    >
                      <Arrow flip={by < 0} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
