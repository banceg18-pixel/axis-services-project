import { cn } from "@/lib/utils";

/** Five-star rating row; `value` filled stars out of 5. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={cn("h-4 w-4", i < value ? "fill-accent" : "fill-white/25")}
          aria-hidden="true"
        >
          <path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.1l-4.95 2.6.94-5.49-4-3.9 5.53-.8z" />
        </svg>
      ))}
    </div>
  );
}
