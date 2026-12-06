import Link from "next/link";
import { cn } from "@/lib/cn";

export type StepperItem = { key: string; label: string; href?: string };

/**
 * Order progress: done steps are links (to go back), the current one is
 * marked with aria-current. Square markers in the site's mono label style.
 */
export function Stepper({ items, current, label }: { items: StepperItem[]; current: number; label: string }) {
  return (
    <nav aria-label={label} className="w-full overflow-x-auto">
      <ol className="flex min-w-max items-center gap-2 md:gap-3">
        {items.map((item, i) => {
          const done = i < current;
          const active = i === current;
          const marker = (
            <span
              className={cn(
                "type-label flex size-6 shrink-0 items-center justify-center border-[0.5px]",
                active ? "border-night bg-night text-white" : done ? "border-ink bg-white text-ink" : "border-line bg-white text-subtle",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          );
          const text = <span className={cn("type-caption-regular", active ? "text-ink" : done ? "text-ink" : "text-subtle")}>{item.label}</span>;
          return (
            <li key={item.key} className="flex items-center gap-2 md:gap-3" aria-current={active ? "step" : undefined}>
              {done && item.href ? (
                <Link href={item.href} className="flex items-center gap-2 underline-offset-4 hover:underline">
                  {marker}
                  {text}
                </Link>
              ) : (
                <span className="flex items-center gap-2">
                  {marker}
                  {text}
                </span>
              )}
              {i < items.length - 1 && <span aria-hidden className="h-px w-3 bg-line lg:w-6" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
