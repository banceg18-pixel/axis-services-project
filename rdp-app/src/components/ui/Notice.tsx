import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type NoticeTone = "info" | "success" | "warning" | "danger";

const tones: Record<NoticeTone, string> = {
  info: "bg-info-bg text-info-fg",
  success: "bg-success-bg text-success-fg",
  warning: "bg-warning-bg text-warning-fg",
  danger: "bg-danger-bg text-danger-fg",
};

/**
 * Inline status message (hairline frame, tinted background, square corners).
 * `danger` and `warning` are announced to screen readers immediately.
 */
export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: NoticeTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("flex flex-col gap-1 border-[0.5px] border-line px-4 py-3", tones[tone], className)}
    >
      {title && <p className="type-body-15 font-normal">{title}</p>}
      {children && <div className="type-body">{children}</div>}
    </div>
  );
}
