'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import ClipReveal from '@/components/ui/ClipReveal';
import { cn } from '@/lib/cn';
import { blurProps } from '@/lib/blur';

/**
 * A photo in a fixed frame (`className` gives its size): wiped open from the
 * bottom when it scrolls into view (<ClipReveal>), then drifting slightly
 * slower than the page while it crosses the screen, for a touch of depth.
 */
export default function ParallaxMedia({
  src,
  alt,
  className,
  sizes = '100vw',
  priority,
  imageClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imageClassName?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-7%', '7%']);

  return (
    <div ref={frame} className={cn('relative overflow-hidden rounded-card bg-ink', className)}>
      <ClipReveal>
        <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[8%]">
          <Image src={src} {...blurProps(src)} alt={alt} fill priority={priority} sizes={sizes} className={cn('object-cover', imageClassName)} />
        </motion.div>
      </ClipReveal>
    </div>
  );
}
