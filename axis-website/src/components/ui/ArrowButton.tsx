import Link from 'next/link';
import SlidingText from '@/components/ui/SlidingText';
import { cn } from '@/lib/cn';

/* a minimum height: on touch screens a long label may wrap onto a second line */
const sizes = {
  md: 'min-h-11 gap-[10px] px-5 text-[14px]',
  lg: 'min-h-[52px] gap-3 px-6 text-[15px]',
} as const;

/**
 * Square white call-to-action with an arrow. On hover (or keyboard focus)
 * green sweeps in from the left — and back out to the right on leave — while
 * the label slides to a fresh copy and the arrow nudges forward.
 *
 * With `href` it is its own link; with `type` it is a form button. With
 * neither, it renders as a plain label for a card that is itself the link:
 * the card then carries the `group/slide` class, so hovering anywhere on the
 * card plays the animation.
 */
export default function ArrowButton({
  href,
  children,
  size = 'lg',
  className,
  type,
  disabled,
  onClick,
}: {
  href?: string;
  children: string;
  size?: keyof typeof sizes;
  className?: string;
  type?: 'submit' | 'button';
  disabled?: boolean;
  /** with `type="button"`: what a click does */
  onClick?: () => void;
}) {
  const classes = cn(
    'relative inline-flex items-center overflow-hidden bg-white font-medium text-jet',
    (href || type) && 'group/slide',
    type && 'disabled:cursor-wait disabled:opacity-70',
    sizes[size],
    className,
  );
  const inner = (
    <>
      <span
        aria-hidden
        className="absolute inset-0 origin-right scale-x-0 bg-green transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover/slide:origin-left group-hover/slide:scale-x-100 group-focus-visible/slide:origin-left group-focus-visible/slide:scale-x-100"
      />
      <SlidingText className="relative">{children}</SlidingText>
      <svg
        width="16"
        height="12"
        viewBox="0 0 16 12"
        fill="none"
        aria-hidden
        className="relative shrink-0 transition-transform duration-500 ease-strata group-hover/slide:translate-x-1 group-focus-visible/slide:translate-x-1"
      >
        <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );

  if (href)
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  if (type)
    return (
      <button type={type} disabled={disabled} onClick={onClick} className={classes}>
        {inner}
      </button>
    );
  return <span className={classes}>{inner}</span>;
}
