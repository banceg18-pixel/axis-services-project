"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

/** "Price guaranteed until 14:32 (12 min left)"; refreshes the page when the quote expires. */
export function QuoteCountdown({ expiresAt }: { expiresAt: string }) {
  const t = useTranslations("order");
  const router = useRouter();
  const end = new Date(expiresAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= end) router.refresh();
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [end, router]);

  const time = new Intl.DateTimeFormat("fr-FR", { timeStyle: "short" }).format(new Date(end));
  const minutes = now === null ? null : Math.max(0, Math.ceil((end - now) / 60_000));
  return (
    <p className="type-caption text-subtle" aria-live="polite">
      {t("validUntil", { time })}
      {minutes !== null && ` (${t("remaining", { minutes })})`}
    </p>
  );
}
