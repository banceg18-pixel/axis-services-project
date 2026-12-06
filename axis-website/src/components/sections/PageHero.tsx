import type { ReactNode } from 'react';
import Button from '@/components/ui/Button';
import Label from '@/components/ui/Label';
import Reveal from '@/components/ui/Reveal';
import { cn } from '@/lib/cn';

/**
 * Standard page opener: 150px below the navbar, label + h1 + intro, centred on
 * most pages and left-aligned on the blog index.
 */
export default function PageHero({
  label,
  title,
  body,
  cta,
  align = 'center',
  children,
}: {
  label?: string;
  title: ReactNode;
  body?: string;
  cta?: { label: string; href: string };
  align?: 'center' | 'left';
  children?: ReactNode;
}) {
  const centred = align === 'center';
  return (
    <section className="section section-top">
      <div className="container">
        <Reveal
          className={cn(
            'flex flex-col',
            centred ? 'items-center text-center' : 'items-start text-left',
          )}
        >
          {label && <Label className="mb-[3px]">{label}</Label>}
          <h1 className={cn('w-full', centred && 'max-w-[500px]')}>{title}</h1>
          {body && (
            <p className={cn('body-text mt-[10px]', centred ? 'max-w-[500px]' : 'max-w-[680px]')}>
              {body}
            </p>
          )}
          {cta && (
            <Button href={cta.href} className="mt-5">
              {cta.label}
            </Button>
          )}
          {children}
        </Reveal>
      </div>
    </section>
  );
}
