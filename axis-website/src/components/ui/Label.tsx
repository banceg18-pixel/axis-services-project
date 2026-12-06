import Image from 'next/image';
import { cn } from '@/lib/cn';

/** Geist Mono uppercase label preceded by the site's asterisk icon. */
export default function Label({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-[10px]', className)}>
      <Image src="/icons/label-icon.svg" alt="" aria-hidden width={15} height={15} className="h-[15px] w-[15px]" />
      <span className="label">{children}</span>
    </span>
  );
}
