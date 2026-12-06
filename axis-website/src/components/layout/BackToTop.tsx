'use client';

import { cn } from '@/lib/cn';

/** Round arrow button that glides back to the top of the page. */
export default function BackToTop({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'group grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-jet text-[#ECEAE4] transition-colors duration-300 hover:bg-green hover:text-jet',
        className,
      )}
    >
      <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden className="transition-transform duration-500 ease-strata group-hover:-translate-y-0.5">
        <path d="M7 15V1M1 7l6-6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
