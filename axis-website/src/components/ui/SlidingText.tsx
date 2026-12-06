import { cn } from '@/lib/cn';

/**
 * The reference template's signature link label: two identical copies stacked
 * inside a clipped 30px box; on hover the stack slides up so the second copy
 * takes the first one's place. On touch screens (no hover) there is one copy
 * only, free to wrap onto a second line in a narrow button, and it stays put
 * (a tap can leave a button "hovered").
 */
export default function SlidingText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('block h-[30px] overflow-hidden [@media(hover:none)]:h-auto', className)}>
      <span className="block transition-transform duration-500 ease-strata group-hover/slide:-translate-y-[30px] [@media(hover:none)]:!translate-y-0">
        <span className="flex h-[30px] items-center [@media(hover:none)]:h-auto [@media(hover:none)]:py-1 [@media(hover:none)]:leading-snug">
          {children}
        </span>
        <span className="flex h-[30px] items-center [@media(hover:none)]:hidden" aria-hidden>
          {children}
        </span>
      </span>
    </span>
  );
}
