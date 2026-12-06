import { cn } from "@/lib/utils";

/**
 * Generic integration badge: a tinted rounded tile with the partner's
 * initial. An original, brand-neutral representation (not a reproduction of
 * any third-party logo artwork).
 */
export function IntegrationTile({
  initial,
  color,
  size = "md",
  className,
}: {
  initial: string;
  color: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims = size === "lg" ? "size-14 text-lg" : size === "sm" ? "size-9 text-xs" : "size-11 text-sm";
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-semibold lowercase shadow-sm ring-1 ring-black/5",
        dims,
        className,
      )}
      style={{ backgroundColor: `color-mix(in srgb, ${color} 14%, white)`, color }}
      aria-hidden
    >
      {initial}
    </span>
  );
}
