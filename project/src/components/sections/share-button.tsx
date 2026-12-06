"use client";

import { useState } from "react";
import { Link2, Check } from "lucide-react";

/** Copy-to-clipboard share control, mirroring the reference story page. */
export function ShareButton() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <p className="text-[0.8rem] font-medium text-[var(--ink)]">Share</p>
      <button
        onClick={copy}
        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2 text-[0.85rem] font-medium text-[var(--ink)]"
      >
        {copied ? <Check className="size-4 text-brand-green" /> : <Link2 className="size-4" />}
        {copied ? "Copied!" : "Copy to clipboard"}
      </button>
    </div>
  );
}
