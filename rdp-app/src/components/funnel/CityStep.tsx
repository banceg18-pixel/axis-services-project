"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { funnelHref, type FunnelState } from "@/domain/funnel";
import { formatMoney, type Currency } from "@/domain/money";
import type { FunnelCity } from "@/server/funnel";
import { Notice } from "@/components/ui/Notice";
import { OptionCard } from "@/components/ui/OptionCard";
import { Flag } from "@/components/ui/Flag";
import { SubmitButton } from "@/components/ui/SubmitButton";

/** Step 2 — cities able to deliver the chosen configuration (real data-center city). */
export function CityStep({ state, currency, cities }: { state: FunnelState; currency: Currency; cities: FunnelCity[] }) {
  const t = useTranslations("funnel");
  const tc = useTranslations("common");
  const router = useRouter();
  const [selected, setSelected] = useState(state.citySlug ?? "");
  const [pending, setPending] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setPending(true);
    router.push(funnelHref(state, { citySlug: selected, step: "duree" }));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h2 className="type-title text-ink">{t("city.title")}</h2>
        <p className="type-body text-muted">{t("city.subtitle")}</p>
      </header>
      {cities.length === 0 ? (
        <Notice tone="warning">{t("city.none")}</Notice>
      ) : (
        <fieldset className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <legend className="sr-only">{t("city.title")}</legend>
          {cities.map((c) => (
            <OptionCard key={c.slug} name="ville" value={c.slug} checked={selected === c.slug} onChange={() => setSelected(c.slug)} required>
              <span className="flex items-center gap-2.5 pr-6">
                <Flag emoji={c.flag} className="text-[18px]" />
                <span className="flex flex-col">
                  <span className="type-body-15 text-ink">{c.city}</span>
                  <span className="type-caption text-subtle">{c.countryName}</span>
                </span>
              </span>
              <span className="type-caption-regular text-ink">
                {t("city.price", { price: formatMoney(c.shownAmount, currency), duration: tc("durationDays", { days: c.shownDays }) })}
              </span>
            </OptionCard>
          ))}
        </fieldset>
      )}
      <div className="flex flex-col-reverse items-stretch gap-3 md:flex-row md:items-center md:justify-between">
        <Link href={funnelHref(state, { step: "configuration" })} className="type-caption-regular text-center text-navy underline underline-offset-2">
          {t("back")}
        </Link>
        {cities.length > 0 && (
          <SubmitButton pending={pending} pendingLabel="…" className="md:w-auto">
            {t("continue")}
          </SubmitButton>
        )}
      </div>
    </form>
  );
}
