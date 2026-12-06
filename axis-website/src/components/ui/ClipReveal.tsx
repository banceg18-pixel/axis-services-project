'use client';

import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/* not quite closed: a fully clipped element never counts as visible, which
   would also keep a lazy image inside from ever loading */
const wipe: Variants = {
  hidden: { clipPath: 'inset(99.8% 0% 0% 0%)' },
  shown: (delay: number) => ({
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: { duration: 1.2, ease: [0.77, 0, 0.175, 1], delay },
  }),
};
const settle: Variants = {
  hidden: { scale: 1.15 },
  shown: (delay: number) => ({ scale: 1, transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1], delay } }),
};

/**
 * Media reveal used for photos: the frame is wiped open from the bottom while
 * what's inside settles from a slight zoom — played once, when it scrolls
 * into view (watched on an unclipped wrapper). Fills its positioned parent
 * unless `className` says otherwise.
 */
export default function ClipReveal({
  children,
  delay = 0,
  className = 'absolute inset-0',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.2 }}>
      <motion.div className="absolute inset-0" variants={wipe} custom={delay}>
        <motion.div className="absolute inset-0" variants={settle} custom={delay}>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
