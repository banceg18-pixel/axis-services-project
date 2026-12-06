import { cn } from "@/lib/cn";

export type DeliveryTrackerStep = { key: string; label: string; hint?: string };

/**
 * Delivery progress after payment (docs/RDPFLEX_SPEC.md §4): vertical list of
 * square markers, same visual language as the order Stepper. The current
 * step gently pulses (only when motion is allowed); the page refreshes itself
 * while the worker moves the order forward.
 */
export function DeliveryTracker({ steps, current, label }: { steps: DeliveryTrackerStep[]; current: number; label: string }) {
  return (
    <ol aria-label={label} className="flex flex-col">
      {steps.map((step, i) => {
        const done = i < current || (i === current && i === steps.length - 1);
        const active = i === current && !done;
        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0" aria-current={active ? "step" : undefined}>
            {i < steps.length - 1 && <span aria-hidden className={cn("absolute top-7 left-3 h-[calc(100%-28px)] w-px", done ? "bg-ink" : "bg-line")} />}
            <span
              className={cn(
                "type-label relative flex size-6 shrink-0 items-center justify-center border-[0.5px]",
                done ? "border-ink bg-white text-ink" : active ? "border-night bg-night text-white" : "border-line bg-white text-subtle",
              )}
            >
              {active && <span aria-hidden className="absolute -inset-[3px] border-[0.5px] border-periwinkle motion-safe:animate-pulse" />}
              {done ? (
                <svg aria-hidden viewBox="0 0 12 12" className="size-3">
                  <path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </span>
            <span className="flex flex-col gap-0.5 pt-0.5">
              <span className={cn("type-body", done || active ? "text-ink" : "text-subtle")}>{step.label}</span>
              {active && step.hint && <span className="type-caption text-subtle">{step.hint}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
