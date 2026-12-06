"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-renders the page from the server every few seconds while waiting for
 * something only the server knows (payment confirmed by webhook, delivery
 * progress). Stops after `maxSeconds`.
 */
export function AutoRefresh({ intervalMs = 3000, maxSeconds = 180 }: { intervalMs?: number; maxSeconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => {
      if (Date.now() - started > maxSeconds * 1000) window.clearInterval(id);
      else router.refresh();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [router, intervalMs, maxSeconds]);
  return null;
}
