'use client';

import { motion, type Variants } from 'framer-motion';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const word: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } };
const letter: Variants = {
  hidden: { y: '105%' },
  shown: { y: 0, transition: { duration: 1.1, ease: EASE } },
};
const square: Variants = {
  hidden: { scale: 0 },
  shown: { scale: 1, transition: { duration: 0.6, ease: EASE, delay: 0.55 } },
};

/**
 * The company name as the logo draws it, set as big as the footer panel
 * allows: "axis" in heavy Geist with a round dot on the i (a dotless ı plus
 * a circle) and the logo's green square on the baseline. Sized by its
 * container (`.footer-mark` in globals.css); the letters rise in one after
 * the other when it scrolls into view, then the square pops in.
 */
export default function FooterMark() {
  return (
    <motion.span
      aria-hidden
      variants={word}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      className="footer-mark flex items-baseline font-sans font-bold leading-none tracking-[-0.04em] text-jet"
    >
      {['a', 'x', 'ı', 's'].map((ch) => (
        <motion.span key={ch} variants={letter} className="relative inline-block">
          {ch}
          {ch === 'ı' && (
            <span className="absolute bottom-[calc(0.145em+0.59em)] left-1/2 h-[0.177em] w-[0.177em] -translate-x-1/2 rounded-full bg-jet" />
          )}
        </motion.span>
      ))}
      <motion.span
        variants={square}
        className="ml-[0.05em] inline-block h-[0.177em] w-[0.177em] origin-bottom-left bg-green"
      />
    </motion.span>
  );
}
