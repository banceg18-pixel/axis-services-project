"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { formatMoney, type Currency } from "@/domain/money";
import type { FunnelDuration } from "@/server/funnel";
import { Flag } from "@/components/ui/Flag";
import { useFunnelLive } from "./FunnelLive";

export type SummaryData = {
  currency: Currency;
  offerName: string | null;
  isCustom: boolean;
  resources: { vcpu: number; ramGb: number; diskGb: number; windowsVersion: string } | null;
  city: { name: string; flag: string } | null;
  /** Durations available in the selected city, with their price. */
  durations: FunnelDuration[];
  /** "From" price shown before the city and duration are known. */
  fromAmount: number | null;
};

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="type-body text-subtle">{label}</dt>
      <dd className="type-body text-right text-ink">{value}</dd>
    </div>
  );
}

function endDate(now: number, days: number): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(now + days * 86_400_000));
}

/**
 * Price summary, always visible: sticky side panel on desktop, fixed bottom
 * bar on mobile. Follows the duration picked in step 3 without waiting.
 */
export function SummaryPanel({ data }: { data: SummaryData }) {
  const t = useTranslations("funnel.summary");
  const tc = useTranslations("common");
  const { days } = useFunnelLive();
  const [open, setOpen] = useState(false);
  const [now] = useState(() => Date.now());
  const selected = data.durations.find((d) => d.days === days) ?? null;
  const amount = selected?.amount ?? null;

  const details = (
    <dl className="flex flex-col gap-2.5">
      {data.resources ? (
        <div className="flex flex-col gap-1">
          <dt className="type-body-15 text-ink">{data.isCustom ? t("custom") : t("offer", { name: data.offerName ?? "" })}</dt>
          <dd className="type-body text-subtle">
            {t("resources", { vcpu: data.resources.vcpu, ram: data.resources.ramGb, disk: data.resources.diskGb })} ·{" "}
            {tc("windowsServer", { version: data.resources.windowsVersion })}
          </dd>
        </div>
      ) : (
        <p className="type-body text-subtle">{t("empty")}</p>
      )}
      {data.city && <Row label={t("city")} value={<><Flag emoji={data.city.flag} className="mr-1.5" />{data.city.name}</>} />}
      {selected && <Row label={t("duration")} value={tc("durationDays", { days: selected.days })} />}
      {selected && (
        <div className="flex items-start justify-between gap-4">
          <dt className="type-body text-subtle">{t("endsOn")}</dt>
          <dd className="type-body text-right text-ink" suppressHydrationWarning>
            {endDate(now, selected.days)}
          </dd>
        </div>
      )}
    </dl>
  );

  const total =
    amount !== null ? (
      <span className="type-heading text-ink">{formatMoney(amount, data.currency)}</span>
    ) : data.fromAmount !== null ? (
      <span className="flex flex-col items-end">
        <span className="type-caption text-subtle">{t("from")}</span>
        <span className="type-title text-ink">{formatMoney(data.fromAmount, data.currency)}</span>
      </span>
    ) : (
      <span className="type-title text-subtle">—</span>
    );

  return (
    <>
      {/* Desktop: sticky panel */}
      <aside
        aria-label={t("title")}
        className="hidden h-fit flex-col gap-6 border-[0.5px] border-line bg-surface p-6 lg:sticky lg:top-[90px] lg:flex"
      >
        <h2 className="type-title text-ink">{t("title")}</h2>
        {details}
        <div className="flex items-end justify-between gap-4 border-t-[0.5px] border-line pt-4" aria-live="polite">
          <span className="type-body text-subtle">{t("total")}</span>
          {total}
        </div>
        <p className="type-caption text-subtle">{t("delivery")}</p>
      </aside>

      {/* Mobile: fixed bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t-[0.5px] border-line bg-surface lg:hidden">
        {open && <div className="max-h-[50vh] overflow-y-auto border-b-[0.5px] border-line px-4 py-4">{details}</div>}
        <div className="flex items-center justify-between gap-4 px-4 py-3" aria-live="polite">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="type-caption-regular cursor-pointer text-navy underline underline-offset-2"
          >
            {open ? t("hide") : t("details")}
          </button>
          <div className="flex items-center gap-3">
            <span className="type-caption text-subtle">{t("total")}</span>
            {total}
          </div>
        </div>
      </div>
    </>
  );
}
