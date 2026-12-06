'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'framer-motion';
import BandReveal from '@/components/ui/BandReveal';
import ClipReveal from '@/components/ui/ClipReveal';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { faqImages } from '@/data/site';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { blurProps } from '@/lib/blur';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** a plus whose vertical stroke folds away into a minus when open */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="relative block h-3 w-3 shrink-0">
      <span className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-current" />
      <span
        className={cn(
          'absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-current transition-transform duration-500 ease-strata',
          open && 'rotate-90 scale-y-0',
        )}
      />
    </span>
  );
}

/**
 * Home FAQ, after the testimonials — an accordion that doubles as a tab
 * switcher. Desktop: the screen under the navbar split in two, the title at
 * the top of the left half and the numbered questions at its bottom, one
 * always open; the right half shows a photo for the open question, which
 * cross-fades as another one opens. Below 992px the photo follows the list.
 */
export default function FaqTabs({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const { title, intro } = t.home.faq;
  const items = t.faqs.map((item, i) => ({ ...item, image: faqImages[i % faqImages.length] }));
  const [active, setActive] = useState(0);

  return (
    <section id="faq" className="section section-gap scroll-mt-[var(--nav-h)]">
      <div className="container grid gap-10 dk:h-[calc(var(--screen-h)-var(--nav-h))] dk:min-h-[600px] dk:grid-cols-2 dk:gap-[clamp(40px,5vw,96px)]">
        <div className="flex flex-col dk:justify-between">
          <div>
            <BandReveal className="w-fit">
              <h2>{title}</h2>
            </BandReveal>
            <Reveal y={20} delay={0.2}>
              <p className="mt-4 max-w-[440px] text-[16px] leading-[1.6] text-grey-light">{intro}</p>
            </Reveal>
          </div>

          <Reveal y={30} delay={0.1} className="mt-10 dk:mt-0">
            <ul className="border-t border-white/[0.12]">
              {items.map((item, i) => {
                const open = i === active;
                return (
                  <li key={item.question} className="border-b border-white/[0.12]">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setActive(i)}
                      className="group flex w-full items-center gap-4 py-[18px] text-left tb:gap-6"
                    >
                      <span
                        className={cn(
                          'w-6 shrink-0 font-mono text-[12px] transition-colors duration-500',
                          open ? 'text-green' : 'text-white/35',
                        )}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'flex-1 text-[17px] leading-snug transition-colors duration-500 tb:text-[19px] dk:text-[clamp(17px,1.35vw,21px)]',
                          open ? 'text-white' : 'text-white/45 group-hover:text-white/80',
                        )}
                      >
                        {item.question}
                      </span>
                      <span className={cn('transition-colors duration-500', open ? 'text-white' : 'text-white/45')}>
                        <PlusMinus open={open} />
                      </span>
                    </button>
                    <motion.div
                      initial={false}
                      animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[560px] pb-6 pl-10 pr-6 text-[15px] leading-[1.65] text-grey-light tb:pl-12 tb:text-[16px]">
                        {item.answer}
                      </p>
                    </motion.div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-card tb:aspect-[16/10] dk:aspect-auto dk:h-full">
          <ClipReveal>
            {/* every photo is mounted (and loaded) up front; switching only
                cross-fades them, so a new question never waits on a download */}
            {items.map((item, i) => (
              <Image
                key={item.question}
                src={item.image}
                {...blurProps(item.image)}
                alt=""
                fill
                sizes="(max-width: 991px) 100vw, 50vw"
                className={cn(
                  'object-cover transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  i === active ? 'scale-100 opacity-100' : 'scale-[1.08] opacity-0',
                )}
              />
            ))}
          </ClipReveal>
        </div>
      </div>
    </section>
  );
}
