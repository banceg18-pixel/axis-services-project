import Link from 'next/link';
import { cn } from '@/lib/cn';

/** "Learn more ›" — label plus a chevron that nudges right on hover. */
export default function TextLink({
  href,
  children = 'Learn more',
  className,
}: {
  href: string;
  children?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group/link inline-flex items-center gap-[6px] text-[15px] font-medium leading-[22.5px] text-white',
        'transition-colors duration-300 ease-strata hover:text-grey-light',
        className,
      )}
    >
      {children}
      <svg
        width="7"
        height="12"
        viewBox="0 0 7 12"
        fill="none"
        aria-hidden
        className="transition-transform duration-300 ease-strata group-hover/link:translate-x-1"
      >
        <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
