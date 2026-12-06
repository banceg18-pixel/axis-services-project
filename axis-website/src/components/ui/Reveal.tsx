'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  y?: number;
  delay?: number;
  className?: string;
} & Omit<HTMLMotionProps<'div'>, 'children'>;

/** Scroll reveal used throughout: opacity 0→1 with a 40px rise, played once. */
export default function Reveal({ children, y = 40, delay = 0, className, ...rest }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1], delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
