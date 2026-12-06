import Image from 'next/image';
import { cn } from '@/lib/cn';

/** Asterisk-marked feature list used on expertise cards, work cards and services. */
export default function BulletList({
  items,
  className,
  medium,
}: {
  items: string[];
  className?: string;
  medium?: boolean;
}) {
  return (
    <ul className={cn('flex flex-col gap-[10px]', className)}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-start gap-[10px]">
          <Image
            src="/icons/label-icon.svg"
            alt=""
            aria-hidden
            width={15}
            height={15}
            className="mt-[4px] h-[15px] w-[15px] shrink-0"
          />
          <span className={cn('text-body text-grey-light', medium && 'font-medium')}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}
