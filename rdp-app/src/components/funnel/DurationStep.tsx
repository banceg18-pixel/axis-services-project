"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { funnelHref, type FunnelState } from "@/domain/funnel";
import { formatMoney, type Currency } from "@/domain/money";
import type { FunnelDuration } from "@/server/funnel";
import { Notice } from "@/components/ui/Notice";
import { OptionCard } from "@/components/ui/OptionCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFunnelLive } from "./FunnelLive";

/** Step 3 — rental duration; price and end date follow the selection immediately. */
export function DurationStep({
  state,
  currency,
  durations,
  shortRentalsElsewhere,
}: {
  state: FunnelState;
  currency: Currency;
  durations: FunnelDuration[];
  /** Some durations under 30 days exist in the catalog but not in this city. */
  shortRentalsElsewhere: boolean;
}) {
  const t = useTranslations("funnel");
  const tc = useTranslations("common");
  const router = useRouter();
  const { days, setDays } = useFunnelLive();
  const [pending, setPending] = useState(false);
  // Fixed once: end dates are shown to the day.
  const [now] = useState(() => Date.now());

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!days) return;
    setPending(true);
    router.push(funnelHref(state, { durationDays: days, step: "compte" }));
  }

  const endsOn = (d: number) =>
    t("duration.endsOn", { date: new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(now + d * 86_400_000)) });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h2 className="type-title text-ink">{t("duration.title")}</h2>
        <p className="type-body text-muted">{t("duration.subtitle")}</p>
      </header>
      <fieldset className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        <legend className="sr-only">{t("duration.title")}</legend>
        {durations.map((d) => (
          <OptionCard key={d.id} name="duree" value={String(d.days)} checked={days === d.days} onChange={() => setDays(d.days)} required>
            <span className="flex items-baseline justify-between gap-3 pr-6">
              <span className="type-body-15 text-ink">{tc("durationDays", { days: d.days })}</span>
              <span className="type-title text-ink">{formatMoney(d.amount, currency)}</span>
            </span>
            <span className="type-caption text-subtle" suppressHydrationWarning>
              {endsOn(d.days)}
            </span>
          </OptionCard>
        ))}
      </fieldset>
      {shortRentalsElsewhere && <Notice tone="info">{t("duration.shortUnavailable")}</Notice>}
      <div className="flex flex-col-reverse items-stretch gap-3 md:flex-row md:items-center md:justify-between">
        <Link href={funnelHref(state, { step: "ville" })} className="type-caption-regular text-center text-navy underline underline-offset-2">
          {t("back")}
        </Link>
        <SubmitButton pending={pending} pendingLabel="…" className="md:w-auto">
          {t("continue")}
        </SubmitButton>
      </div>
    </form>
  );
}
