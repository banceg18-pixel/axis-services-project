"use client";

import { useRef, useState } from "react";
import { formatNumber } from "@/lib/format";

const STEPS = 1000;

/** A readable amount: 1 € steps under 100 €, then 10, 50, 100, 500 €. */
function rounded(value: number): number {
  const step = value < 100 ? 1 : value < 1000 ? 10 : value < 10000 ? 50 : value < 50000 ? 100 : 500;
  return Math.round(value / step) * step;
}

/**
 * Price filter as a two-handle slider. Prices span 20 € to 100 000 €+, so the
 * scale is logarithmic (a linear one would squeeze nearly every product into
 * its first few pixels). Releasing a handle applies the filter: the form is a
 * plain GET carrying the other filters as hidden fields (`children`).
 */
export default function PriceRangeFilter({
  action,
  min,
  max,
  selectedMin,
  selectedMax,
  children,
}: {
  action: string;
  min: number;
  max: number;
  selectedMin?: number;
  selectedMax?: number;
  children?: React.ReactNode;
}) {
  const lo = Math.max(1, Math.floor(min));
  const hi = Math.max(lo + 1, Math.ceil(max));
  const ratio = Math.log(hi / lo);

  const toPrice = (position: number) => {
    if (position <= 0) return lo;
    if (position >= STEPS) return hi;
    return Math.min(hi, Math.max(lo, rounded(lo * Math.exp((position / STEPS) * ratio))));
  };
  const toPosition = (price: number) =>
    Math.round((Math.log(Math.min(hi, Math.max(lo, price)) / lo) / ratio) * STEPS);

  const [from, setFrom] = useState(selectedMin !== undefined ? toPosition(selectedMin) : 0);
  const [to, setTo] = useState(selectedMax !== undefined ? toPosition(selectedMax) : STEPS);
  const form = useRef<HTMLFormElement>(null);
  const latest = useRef({ from, to });
  latest.current = { from, to };

  const apply = () => {
    const el = form.current;
    if (!el) return;
    const { from: a, to: b } = latest.current;
    const minField = el.elements.namedItem("minPrice") as HTMLInputElement;
    const maxField = el.elements.namedItem("maxPrice") as HTMLInputElement;
    // At the ends of the scale the bound is dropped: no filter on that side.
    minField.disabled = a <= 0;
    maxField.disabled = b >= STEPS;
    minField.value = String(toPrice(a));
    maxField.value = String(toPrice(b));
    el.requestSubmit();
  };

  const gap = 10; // the handles never cross
  const left = (from / STEPS) * 100;
  const right = 100 - (to / STEPS) * 100;

  return (
    <form ref={form} className="shop-range" action={action} method="get">
      {children}
      <input type="hidden" name="minPrice" defaultValue="" />
      <input type="hidden" name="maxPrice" defaultValue="" />
      <div className="shop-range__values" aria-hidden="true">
        <span>{formatNumber(toPrice(from))} €</span>
        <span>{formatNumber(toPrice(to))} €</span>
      </div>
      <div className="shop-range__slider">
        <div className="shop-range__track" />
        <div className="shop-range__fill" style={{ left: `${left}%`, right: `${right}%` }} />
        <input
          type="range"
          min={0}
          max={STEPS}
          value={from}
          aria-label="Prix minimum"
          aria-valuetext={`${formatNumber(toPrice(from))} €`}
          onChange={(event) => setFrom(Math.min(Number(event.target.value), to - gap))}
          onPointerUp={apply}
          onKeyUp={(event) => event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End" ? apply() : null}
        />
        <input
          type="range"
          min={0}
          max={STEPS}
          value={to}
          aria-label="Prix maximum"
          aria-valuetext={`${formatNumber(toPrice(to))} €`}
          onChange={(event) => setTo(Math.max(Number(event.target.value), from + gap))}
          onPointerUp={apply}
          onKeyUp={(event) => event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End" ? apply() : null}
        />
      </div>
      <div className="shop-range__bounds" aria-hidden="true">
        <span>{formatNumber(lo)} €</span>
        <span>{formatNumber(hi)} €</span>
      </div>
    </form>
  );
}
