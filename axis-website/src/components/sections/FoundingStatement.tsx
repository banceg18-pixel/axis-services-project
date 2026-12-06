'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';

function Word({
  children,
  progress,
  range,
  green,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  green: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const blur = useTransform(progress, range, ['blur(6px)', 'blur(0px)']);
  return (
    <motion.span style={{ opacity, filter: blur }} className={cn('mr-[0.24em] inline-block', green && 'text-green')}>
      {children}
    </motion.span>
  );
}

/**
 * The founding statement, pinned for a while as its words sharpen one by one
 * with the scroll — its key phrase coming out in green. About two screens of
 * scroll on desktop, a little less on phones.
 */
export default function FoundingStatement({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const { founding, foundingHighlight } = t.about;
  const words = founding.split(' ');
  /* which words belong to the highlighted phrase */
  const start = founding.indexOf(foundingHighlight);
  const end = start + foundingHighlight.length;
  let cursor = 0;
  const marks = words.map((word) => {
    const at = founding.indexOf(word, cursor);
    cursor = at + word.length;
    return start !== -1 && at >= start && at < end;
  });

  return (
    <section className="section section-gap">
      <div ref={track} className="container h-[180vh] dk:h-[220vh]">
        <div className="sticky top-[var(--nav-h)] flex h-[calc(var(--screen-h)-var(--nav-h))] flex-col justify-center dk:top-0 dk:h-[var(--screen-h)]">
          <p className="max-w-[1100px] font-display text-[clamp(28px,3.7vw,60px)] font-medium leading-[1.14] tracking-[-0.035em] text-white">
            {words.map((word, i) => (
              <Word
                key={`${word}-${i}`}
                progress={scrollYProgress}
                range={[(i / words.length) * 0.85, ((i + 1) / words.length) * 0.85]}
                green={marks[i]}
              >
                {word}
              </Word>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
