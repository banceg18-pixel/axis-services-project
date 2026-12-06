"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/cn";

type SubmitButtonProps = {
  children: string;
  pendingLabel?: string;
  /** Forces the pending state (forms driven by client state instead of a form action). */
  pending?: boolean;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
};

const variants = {
  primary: "bg-night text-white hover:bg-ink-90",
  secondary: "border-[0.5px] border-line bg-white text-ink hover:bg-surface-2",
  danger: "bg-danger-fg text-white hover:opacity-90",
};

/** Submit button (a real <button>) matching the site's call-to-action style. */
export function SubmitButton({ children, pendingLabel, pending, variant = "primary", className }: SubmitButtonProps) {
  const status = useFormStatus();
  const isPending = pending ?? status.pending;
  return (
    <button
      type="submit"
      disabled={isPending}
      aria-busy={isPending || undefined}
      className={cn(
        "type-button flex w-full items-center justify-center px-8 py-3.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
    >
      {isPending ? (pendingLabel ?? "…") : children}
    </button>
  );
}
