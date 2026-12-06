"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { configuratorOptions, type PlanShape } from "@/domain/configurator";
import { funnelHref, type FunnelState } from "@/domain/funnel";
import { formatMoney, type Currency } from "@/domain/money";
import type { FunnelOffer } from "@/server/funnel";
import { Notice } from "@/components/ui/Notice";
import { OptionCard } from "@/components/ui/OptionCard";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SubmitButton } from "@/components/ui/SubmitButton";

const CUSTOM = "__libre";

type Props = {
  state: FunnelState;
  currency: Currency;
  offers: FunnelOffer[];
  shapes: PlanShape[];
  /** keyed by `${vcpu}-${ram}-${disk}` */
  customFromPrices: Record<string, number | null>;
};

function windowsFor(shapes: PlanShape[], min: { vcpu: number; ramGb: number; diskGb: number }): string[] {
  return [
    ...new Set(shapes.filter((s) => s.vcpu >= min.vcpu && s.ramGb >= min.ramGb && s.diskGb >= min.diskGb).flatMap((s) => s.windowsVersions)),
  ].sort();
}

/** Step 1 — a preset offer (door A) or a free configuration (door B). */
export function ConfigurationStep({ state, currency, offers, shapes, customFromPrices }: Props) {
  const t = useTranslations("funnel");
  const tc = useTranslations("common");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [selected, setSelected] = useState<string>(
    state.mode === "custom" ? CUSTOM : (state.offerSlug ?? offers.find((o) => o.highlighted)?.slug ?? offers[0]?.slug ?? CUSTOM),
  );
  const [wanted, setWanted] = useState({ ...state.custom, windowsVersion: state.windowsVersion });
  const [offerWindows, setOfferWindows] = useState(state.windowsVersion ?? "2022");

  const isCustom = selected === CUSTOM;
  const options = configuratorOptions(shapes, wanted);
  const choice = options.choice;
  const offer = offers.find((o) => o.slug === selected) ?? null;
  const offerVersions = offer ? windowsFor(shapes, { vcpu: offer.minVcpu, ramGb: offer.minRamGb, diskGb: offer.minDiskGb }) : [];
  const windowsVersion = isCustom ? choice?.windowsVersion : offerVersions.includes(offerWindows) ? offerWindows : offerVersions[0];
  const customFrom = choice ? customFromPrices[`${choice.vcpu}-${choice.ramGb}-${choice.diskGb}`] : null;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCustom && !choice) return;
    setPending(true);
    const next: FunnelState = isCustom
      ? { ...state, mode: "custom", offerSlug: undefined, custom: { vcpu: choice!.vcpu, ramGb: choice!.ramGb, diskGb: choice!.diskGb }, windowsVersion: choice!.windowsVersion, step: "ville" }
      : { ...state, mode: "offer", offerSlug: selected, custom: {}, windowsVersion, step: "ville" };
    router.push(funnelHref(next));
  }

  const numberOptions = (values: number[], unit: "vcpu" | "gb") =>
    values.map((v) => ({ value: String(v), label: unit === "vcpu" ? tc("vcpu", { count: v }) : tc("gb", { count: v }) }));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h2 className="type-title text-ink">{t("configuration.title")}</h2>
        <p className="type-body text-muted">{t("configuration.subtitle")}</p>
      </header>

      {offers.length === 0 && shapes.length === 0 ? (
        <Notice tone="warning">{t("configuration.noOffer")}</Notice>
      ) : (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="sr-only">{t("configuration.title")}</legend>
          {offers.map((o) => (
            <OptionCard key={o.slug} name="selection" value={o.slug} checked={selected === o.slug} onChange={() => setSelected(o.slug)}>
              <span className="flex flex-wrap items-center gap-2 pr-6">
                <span className="type-title text-ink">{o.name}</span>
                {o.badge && <StatusBadge tone="info">{o.badge}</StatusBadge>}
              </span>
              <span className="type-body text-muted">
                {tc("vcpu", { count: o.minVcpu })} · {tc("gb", { count: o.minRamGb })} RAM · {tc("gb", { count: o.minDiskGb })} · {o.description}
              </span>
              {o.fromAmount !== null && (
                <span className="type-caption-regular text-ink">{t("configuration.offerFrom", { price: formatMoney(o.fromAmount, currency) })}</span>
              )}
            </OptionCard>
          ))}
          {shapes.length > 0 && (
            <OptionCard name="selection" value={CUSTOM} checked={isCustom} onChange={() => setSelected(CUSTOM)}>
              <span className="type-title pr-6 text-ink">{t("configuration.customTitle")}</span>
              <span className="type-body text-muted">{t("configuration.customDescription")}</span>
            </OptionCard>
          )}
        </fieldset>
      )}

      {isCustom && choice && (
        <section aria-label={t("configuration.customTitle")} className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Select
              label={t("configuration.vcpu")}
              name="cpu"
              value={String(choice.vcpu)}
              onChange={(e) => setWanted({ ...wanted, vcpu: Number(e.target.value) })}
              options={numberOptions(options.vcpu, "vcpu")}
            />
            <Select
              label={t("configuration.ram")}
              name="ram"
              value={String(choice.ramGb)}
              onChange={(e) => setWanted({ ...wanted, vcpu: choice.vcpu, ramGb: Number(e.target.value) })}
              options={numberOptions(options.ramGb, "gb")}
            />
            <Select
              label={t("configuration.disk")}
              name="disque"
              value={String(choice.diskGb)}
              onChange={(e) => setWanted({ ...wanted, vcpu: choice.vcpu, ramGb: choice.ramGb, diskGb: Number(e.target.value) })}
              options={numberOptions(options.diskGb, "gb")}
            />
            <Select
              label={t("configuration.windows")}
              name="windows"
              value={choice.windowsVersion}
              onChange={(e) => setWanted({ ...wanted, ...choice, windowsVersion: e.target.value })}
              options={options.windowsVersion.map((v) => ({ value: v, label: tc("windowsServer", { version: v }) }))}
            />
          </div>
          <p className="type-caption text-subtle">{t("configuration.customHint")}</p>
          {customFrom != null && (
            <p className="type-body-15 text-ink">{t("configuration.offerFrom", { price: formatMoney(customFrom, currency) })}</p>
          )}
        </section>
      )}

      {!isCustom && offerVersions.length > 1 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="type-caption-regular pb-3 text-ink-80">{t("configuration.windows")}</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {offerVersions.map((v) => (
              <OptionCard key={v} name="windows" value={v} checked={windowsVersion === v} onChange={() => setOfferWindows(v)}>
                <span className="type-body-15 text-ink">{tc("windowsServer", { version: v })}</span>
              </OptionCard>
            ))}
          </div>
        </fieldset>
      )}

      <SubmitButton pending={pending} pendingLabel="…" className="md:w-auto md:self-end">
        {t("continue")}
      </SubmitButton>
    </form>
  );
}
