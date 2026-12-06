import { cn } from "@/lib/utils";

/**
 * Circular prev/next control, reproduced from the reference slider arrows
 * (used by the Upgrade coverflow and the Testimonial slider).
 */
export function ArrowButton({
  direction,
  onClick,
  label,
  disabled,
  className,
}: {
  direction: "left" | "right";
  onClick: () => void;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-300 ease-framer hover:border-accent hover:bg-accent disabled:opacity-40",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className={cn("h-5 w-5", direction === "left" && "rotate-180")}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
}
