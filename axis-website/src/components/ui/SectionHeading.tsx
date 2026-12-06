import type { ReactNode } from 'react';
import Label from '@/components/ui/Label';
import Reveal from '@/components/ui/Reveal';
import { cn } from '@/lib/cn';

/**
 * Label + h2 (+ body). Reveals as one block, or with `stagger` piece by
 * piece — label, then title, then body.
 */
export default function SectionHeading({
  label,
  title,
  body,
  align = 'center',
  stagger = false,
  className,
  children,
}: {
  label?: string;
  title: ReactNode;
  body?: string;
  align?: 'center' | 'left';
  stagger?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  /* one Reveal around everything, or one per piece with growing delays */
  const piece = (node: ReactNode, i: number) =>
    stagger ? (
      <Reveal y={24} delay={i * 0.12}>
        {node}
      </Reveal>
    ) : (
      node
    );
  const Wrapper = stagger ? 'div' : Reveal;

  return (
    <Wrapper
      className={cn(
        'flex flex-col',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className,
      )}
    >
      {label && piece(<Label className="mb-[3px]">{label}</Label>, 0)}
      {piece(<h2 className={cn(align === 'center' && 'text-balance')}>{title}</h2>, 1)}
      {body &&
        piece(
          <p className={cn('body-text mt-[20px] max-w-[620px]', align === 'center' && 'mx-auto')}>{body}</p>,
          2,
        )}
      {children}
    </Wrapper>
  );
}
