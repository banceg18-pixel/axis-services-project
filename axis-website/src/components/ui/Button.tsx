import Link from 'next/link';
import { cn } from '@/lib/cn';
import SlidingText from '@/components/ui/SlidingText';

/**
 * Pill button — white fill, jet-black label, 40px radius, 40px tall.
 * Measured: padding 5px 15px, 15px/22.5, weight 500.
 */
const base =
  'group/slide inline-flex h-10 items-center justify-center rounded-pill px-[15px] py-[5px] ' +
  'text-body font-medium transition-colors duration-300 ease-strata';

const variants = {
  light: 'bg-white text-jet hover:bg-green',
  outline: 'border border-grey-border bg-transparent text-white hover:border-white',
  dark: 'bg-jet text-white hover:bg-black',
} as const;

type Props = {
  children: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: keyof typeof variants;
  className?: string;
  external?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
};

export default function Button({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'light',
  className,
  external,
  disabled,
  ...rest
}: Props) {
  const classes = cn(base, variants[variant], className);
  const inner = <SlidingText>{children}</SlidingText>;

  if (href) {
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      return (
        <a
          href={href}
          className={classes}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          {...rest}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes} {...rest}>
      {inner}
    </button>
  );
}
