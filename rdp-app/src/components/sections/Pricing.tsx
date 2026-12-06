"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CURRENCIES, formatMoney, type Currency } from "@/domain/money";
import { useCurrencyPreference } from "@/lib/use-currency-preference";
import type { PublicDuration, PublicOffer } from "@/server/catalog";
import { cn } from "@/lib/cn";
import { reveal, spring } from "@/lib/motion";
import { Icon } from "@/components/icons/Icon";
import { Brackets } from "@/components/ui/Brackets";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { LoopVideo } from "@/components/ui/LoopVideo";

/** Segmented switch with a sliding bracketed indicator (durations, currency). */
function BracketToggle({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  const optionsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const active = Math.max(0, options.findIndex((o) => o.id === value));

  useLayoutEffect(() => {
    const options = optionsRef.current;
    const indicator = indicatorRef.current;
    if (!options || !indicator) return;
    const place = () => {
      const buttons = Array.from(options.children) as HTMLElement[];
      const target = buttons[active];
      if (!target) return;
      const left = `${buttons.slice(0, active).reduce((sum, b) => sum + b.offsetWidth, 0)}px`;
      const width = `${target.offsetWidth}px`;
      if (indicator.style.left === left && indicator.style.width === width) return;
      if (!placed.current) {
        // First placement: instant, no animation engine needed.
        Object.assign(indicator.style, { left, width, opacity: "1" });
        placed.current = true;
        return;
      }
      // The spring engine is only fetched on the first change of tab.
      void import("framer-motion").then(({ animate }) => animate(indicator, { left, width, opacity: 1 }, spring.tab));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(options);
    Array.from(options.children, (child) => observer.observe(child));
    return () => observer.disconnect();
  }, [active]);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative flex items-center justify-center after:pointer-events-none after:absolute after:inset-0 after:border-[0.5px] after:border-line after:content-['']"
    >
      <div ref={indicatorRef} aria-hidden className="absolute top-0 bottom-0 left-0 z-[1] w-0 bg-white opacity-0">
        <Brackets size="s" tone="grey" bordered />
      </div>
      <div ref={optionsRef} className="relative flex items-center justify-center">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={o.id === value}
            onClick={() => onChange(o.id)}
            className={cn("relative z-[1] flex flex-col items-center justify-center px-4 py-2", o.id !== value && "cursor-pointer")}
          >
            <span className="type-body text-left whitespace-pre text-ink select-none">{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Font size (px) of the element, kept in sync with breakpoints. */
function useFontSize(ref: React.RefObject<HTMLElement | null>, fallback: number) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize(parseFloat(getComputedStyle(el).fontSize) || fallback);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [ref, fallback]);
  return size;
}

/** Prices stacked inside a 40px window: the selected one is centred, the others wait above/below. */
function RollingPrice({
  labels,
  activeIndex,
}: {
  /** One formatted label per duration, in toggle order. */
  labels: string[];
  activeIndex: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const size = useFontSize(ref, 40);
  const offset = 60 - size / 2;
  const line = "type-heading absolute top-1/2 right-0 left-0 -translate-y-1/2 text-left whitespace-pre text-ink";
  return (
    <div className="flex h-10 items-center justify-center">
      <span className="sr-only">{labels[activeIndex]}</span>
      <span className="relative h-10 w-[220px] overflow-hidden" aria-hidden>
        {labels.map((label, i) => (
          <m.span
            key={i}
            ref={i === 0 ? ref : undefined}
            className={line}
            initial={false}
            animate={{ y: (i - activeIndex) * offset }}
            transition={spring.soft}
          >
            {label}
          </m.span>
        ))}
      </span>
    </div>
  );
}

const dashedChip =
  "after:pointer-events-none after:absolute after:inset-0 after:border after:border-dashed after:border-[rgb(224,224,251)] after:content-['']";

const borders = [
  "border-t-[0.5px] border-x-[0.5px] border-b-0 lg:border-r-0 lg:border-b-[0.5px]",
  "border-[0.5px]",
  "border-t-0 border-x-[0.5px] border-b-[0.5px] lg:border-t-[0.5px] lg:border-l-0",
];

function PlanCard({
  offer,
  durations,
  durationId,
  currency,
  index,
}: {
  offer: PublicOffer;
  durations: PublicDuration[];
  durationId: string;
  currency: Currency;
  index: number;
}) {
  const t = useTranslations("pricing");
  const tc = useTranslations("common");
  const activeIndex = Math.max(0, durations.findIndex((d) => d.id === durationId));
  const duration = durations[activeIndex];
  const labels = durations.map((d) => {
    const amount = offer.fromPrice[d.id]?.[currency];
    return amount == null ? t("unavailable") : formatMoney(amount, currency);
  });
  const available = offer.fromPrice[durationId]?.[currency] != null;
  const specs = [
    t("specVcpu", { count: offer.minVcpu }),
    t("specRam", { count: offer.minRamGb }),
    t("specDisk", { count: offer.minDiskGb }),
    t("specOs"),
    t("specLocation"),
  ];
  return (
    <article
      className={cn(
        "relative flex h-[580px] w-full flex-col items-start justify-start overflow-clip",
        offer.highlighted ? "bg-white" : "bg-surface",
      )}
    >
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 z-[2] border-solid border-line", borders[index % 3])} />
      <div className="flex w-full flex-col items-start justify-start gap-6 px-6 py-8 md:px-16">
        <div className={cn("flex w-full items-center", offer.badge ? "justify-between" : "justify-start gap-2.5")}>
          <h3 className="type-title text-center whitespace-pre text-ink">{offer.name}</h3>
          {offer.badge && (
            <span className={cn("relative flex flex-col items-end justify-center bg-lilac-soft px-2 py-1", dashedChip)}>
              <span className="type-caption-regular whitespace-pre text-info-fg">{offer.badge}</span>
            </span>
          )}
        </div>
        <div className="flex w-full flex-col items-start justify-start gap-3 overflow-clip">
          <span className="type-caption text-subtle">{t("from")}</span>
          <RollingPrice labels={labels} activeIndex={activeIndex} />
          <p className="type-body text-left text-muted">
            {duration ? t("perDuration", { duration: tc("durationDays", { days: duration.days }) }) : null}
          </p>
        </div>
      </div>
      <div className="relative z-[1] flex h-px w-full flex-1 flex-col items-start justify-start gap-11 overflow-clip px-6 py-8 after:pointer-events-none after:absolute after:inset-0 after:border-t-[0.5px] after:border-solid after:border-line after:content-[''] md:px-16">
        <div className="flex h-px w-full flex-1 flex-col items-start justify-start gap-6">
          <p className="type-body w-full text-left text-balance text-ink">{offer.description}</p>
          <ul className="flex w-full flex-col items-start justify-start gap-2.5 overflow-clip">
            {specs.map((s) => (
              <li key={s} className="flex w-full items-center justify-start gap-2 overflow-clip">
                <Icon name="check" className="shrink-0 text-black" />
                <span className="type-body w-px flex-1 text-left break-words whitespace-pre-wrap text-ink">{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button
          href={available && duration ? `/commander?offre=${offer.slug}&duree=${duration.days}&devise=${currency}` : `/commander?devise=${currency}`}
          variant={offer.highlighted ? "primary" : "secondary"}
          size="large"
          className="w-full"
        >
          {t("cta")}
        </Button>
      </div>
      {offer.highlighted && <Brackets size="m" tone="grey" className="z-[1]" />}
    </article>
  );
}

/** Pricing section — offers and "from" prices computed from the catalog. */
export function Pricing({
  offers,
  durations,
  defaultCurrency,
}: {
  offers: PublicOffer[];
  durations: PublicDuration[];
  defaultCurrency: Currency;
}) {
  const t = useTranslations("pricing");
  const tc = useTranslations("common");
  const initial = durations.find((d) => d.days === 30) ?? durations[0];
  const [durationId, setDurationId] = useState(initial?.id ?? "");
  const [currency, setCurrency] = useCurrencyPreference(defaultCurrency);
  if (offers.length === 0 || durations.length === 0) return null;
  return (
    <Section id="pricing" label={t("title")}>
      <SectionHeading title={t("title")} description={t("description")} />
      <div className="flex w-full max-w-[1200px] flex-col items-center justify-center gap-[30px] overflow-clip">
        <Reveal from={reveal.fadeUp50} className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <BracketToggle
              label={t("durationGroup")}
              options={durations.map((d) => ({ id: d.id, label: tc("durationDays", { days: d.days }) }))}
              value={durationId}
              onChange={setDurationId}
            />
            <BracketToggle
              label={t("currencyGroup")}
              options={CURRENCIES.map((c) => ({ id: c, label: c }))}
              value={currency}
              onChange={(c) => setCurrency(c as Currency)}
            />
          </div>
          <p className="type-caption text-center text-subtle">{t("currencyHint")}</p>
        </Reveal>
        <Reveal from={reveal.fadeUp50} className="flex w-full flex-col items-center justify-center overflow-clip lg:flex-row">
          {offers.map((offer, i) => (
            <div key={offer.slug} className={cn("relative h-[580px] w-full lg:w-px lg:flex-1", offer.highlighted && "z-[1]")}>
              <PlanCard offer={offer} durations={durations} durationId={durationId} currency={currency} index={i} />
            </div>
          ))}
        </Reveal>
        <Reveal from={reveal.fadeUp50} className="grid w-full grid-cols-1 items-center gap-8 px-4 pb-2 md:grid-cols-[1.4fr_1fr] md:px-8">
          <div className="relative w-full">
            <LoopVideo name="configurator" label={t("videoLabel")} sizes="(min-width: 810px) 700px, 100vw" />
            <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
          </div>
          <div className="flex flex-col items-center gap-4 text-center md:items-start md:text-left">
            <p className="type-body max-w-[420px] text-balance text-muted">{t("configureHint")}</p>
            <Button href={`/commander?config=libre&devise=${currency}`} variant="secondary" size="desktop" className="max-md:px-5 max-md:py-3.5">
              {t("configure")}
            </Button>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
