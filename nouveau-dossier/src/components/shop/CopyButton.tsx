"use client";

import { useEffect, useRef, useState } from "react";

/** Copies a bank detail (IBAN, amount, reference) so it can be pasted as is. */
export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const reset = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(reset.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setCopied(null), 2000);
  }

  return (
    <button
      type="button"
      className="copy-button"
      data-copied={copied === true ? "true" : undefined}
      onClick={copy}
      aria-label={`Copier ${label}`}
    >
      {copied === true ? (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3.5 8.4l2.9 2.9 6-6.3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )}
      <span aria-live="polite">{copied === true ? "Copié" : copied === false ? "Échec" : "Copier"}</span>
    </button>
  );
}
