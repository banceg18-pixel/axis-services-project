"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

/**
 * Time left before the end of the rental. `nowMs` is the platform time at
 * render (it can be moved forward in simulation): the countdown keeps the
 * same offset with the browser clock and refreshes every 30 seconds.
 */
export function Countdown({ expiresAt, nowMs }: { expiresAt: string; nowMs: number }) {
  const t = useTranslations("space.countdown");
  const [offset] = useState(() => nowMs - Date.now());
  const [now, setNow] = useState(nowMs);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now() + offset), 30_000);
    return () => window.clearInterval(id);
  }, [offset]);

  const left = new Date(expiresAt).getTime() - now;
  if (left <= 0) return <span>{t("expired")}</span>;
  const minutes = Math.floor(left / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const time = days > 0 ? t("days", { days, hours }) : hours > 0 ? t("hours", { hours, minutes: minutes % 60 }) : t("minutes", { minutes: Math.max(1, minutes) });
  return <span className="tabular-nums">{t("left", { time })}</span>;
}
