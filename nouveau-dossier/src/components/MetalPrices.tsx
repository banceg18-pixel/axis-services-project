"use client";

import { useEffect, useState } from "react";

interface Quote {
  metal: string;
  label: string;
  pricePerKilo: number;
  pricePerGram: number;
  pricePerOunce: number;
  changePercent: number;
  updatedAt: string;
}

const EURO = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });

/**
 * Live quote panel used on /prix-actuel-de-lor/ and friends. It refreshes on
 * the same 60-second cadence the backend caches on.
 */
export default function MetalPrices({ highlight }: { highlight?: string }) {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch("/api/prices/")
        .then((response) => response.json())
        .then((payload) => {
          if (!cancelled) setQuotes(payload.quotes ?? []);
        })
        .catch(() => {
          if (!cancelled) setQuotes([]);
        });

    void load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  if (!quotes) {
    return (
      <section className="metal-prices">
        <div className="container">
          <p>Chargement des cours…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="metal-prices">
      <div className="container">
        <h2>Cours actuels</h2>
        <ul className="metal-prices__list">
          {quotes.map((quote) => (
            <li
              key={quote.metal}
              className="metal-prices__item"
              data-highlight={highlight === quote.metal}
            >
              <span className="metal-prices__label">{quote.label}</span>
              <span className="metal-prices__value">{EURO.format(quote.pricePerGram)} / g</span>
              <span className="metal-prices__meta">
                {EURO.format(quote.pricePerKilo)} / kg · {EURO.format(quote.pricePerOunce)} / oz
              </span>
              <span
                className="metal-prices__change"
                data-direction={quote.changePercent >= 0 ? "up" : "down"}
              >
                {quote.changePercent >= 0 ? "▲" : "▼"} {Math.abs(quote.changePercent).toFixed(2)} %
              </span>
            </li>
          ))}
        </ul>
        <p className="metal-prices__note">
          Cours indicatifs, mis à jour toutes les minutes. Le prix de rachat définitif est établi en
          bureau après expertise.
        </p>
      </div>
    </section>
  );
}
