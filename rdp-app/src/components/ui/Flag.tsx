import { countryFlag } from "@/domain/localized";
import { cn } from "@/lib/cn";

/**
 * Country flag (decorative: the country name is always written next to it).
 * Uses the self-hosted Twemoji subset so flags also show on Windows.
 */
export function Flag({ countryCode, emoji, className }: { countryCode?: string; emoji?: string; className?: string }) {
  const value = emoji ?? (countryCode ? countryFlag(countryCode) : "");
  if (!value) return null;
  return (
    <span aria-hidden className={cn("flag", className)}>
      {value}
    </span>
  );
}
