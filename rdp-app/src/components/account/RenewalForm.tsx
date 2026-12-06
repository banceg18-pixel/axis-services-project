"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { OptionCard } from "@/components/ui/OptionCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { startRenewalAction } from "@/server/renewals/actions";

export type RenewalChoice = { id: string; days: number; amount: string; newEnd: string };

/** Duration cards (native radios) and the pay button, which follows the selection. */
export function RenewalForm({ reference, currency, options }: { reference: string; currency: string; options: RenewalChoice[] }) {
  const t = useTranslations("space.renew");
  const tc = useTranslations("common");
  const [selected, setSelected] = useState(options[0]?.id ?? "");
  const choice = options.find((o) => o.id === selected);
  return (
    <form action={startRenewalAction} className="flex flex-col gap-6">
      <input type="hidden" name="reference" value={reference} />
      <input type="hidden" name="currency" value={currency} />
      <fieldset className="grid gap-2.5 md:grid-cols-2">
        <legend className="type-title mb-3 text-ink">{t("duration")}</legend>
        {options.map((o) => (
          <OptionCard key={o.id} name="durationId" value={o.id} checked={selected === o.id} onChange={() => setSelected(o.id)} required>
            <span className="flex items-baseline justify-between gap-3 pr-6">
              <span className="type-body-15 text-ink">{tc("durationDays", { days: o.days })}</span>
              <span className="type-title text-ink">{o.amount}</span>
            </span>
            <span className="type-caption text-subtle">{t("newEnd", { date: o.newEnd })}</span>
          </OptionCard>
        ))}
      </fieldset>
      {choice && (
        <SubmitButton pendingLabel="…" className="md:w-auto md:self-end">
          {t("pay", { amount: choice.amount })}
        </SubmitButton>
      )}
    </form>
  );
}
