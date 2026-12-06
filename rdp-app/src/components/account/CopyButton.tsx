"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/** Copies a value to the clipboard; the label confirms for 2 seconds (announced to screen readers). */
export function CopyButton({ value, label, copiedLabel, className }: { value: string; label: string; copiedLabel: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard refused (insecure context): the value stays selectable on the page.
        }
      }}
      className={cn("type-caption-regular cursor-pointer text-navy underline underline-offset-2 hover:text-badge", className)}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
