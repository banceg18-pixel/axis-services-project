"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const TAEG = 5.9;

export function EligibilityCard() {
  const [amount, setAmount] = useState(15000);
  const [months, setMonths] = useState(48);

  const mensualite = useMemo(() => {
    const r = TAEG / 100 / 12;
    return (amount * r) / (1 - Math.pow(1 + r, -months));
  }, [amount, months]);

  const aPct = ((amount - 500) / (75000 - 500)) * 100;
  const mPct = ((months - 6) / (84 - 6)) * 100;

  return (
    <div className="rounded-[2rem] border border-ink/5 bg-white p-6 shadow-soft md:p-8">
      <div className="flex items-center justify-between">
        <span className="chip">Simulateur express</span>
        <span className="text-xs font-medium text-ink/50">TAEG fixe {TAEG.toString().replace(".", ",")} %</span>
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor="elig-amount" className="text-sm font-medium text-ink/60">Montant</label>
          <span className="font-display text-[20px] font-semibold text-ink">{eur.format(amount)}</span>
        </div>
        <input id="elig-amount" type="range" min={500} max={75000} step={500} value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="range mt-3" aria-valuetext={eur.format(amount)}
          style={{ background: `linear-gradient(to right, #12B886 ${aPct}%, #E1F5EC ${aPct}%)` }} />
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor="elig-months" className="text-sm font-medium text-ink/60">Durée</label>
          <span className="font-display text-[20px] font-semibold text-ink">{months} mois</span>
        </div>
        <input id="elig-months" type="range" min={6} max={84} step={6} value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
          className="range mt-3" aria-valuetext={`${months} mois`}
          style={{ background: `linear-gradient(to right, #12B886 ${mPct}%, #E1F5EC ${mPct}%)` }} />
      </div>

      <div className="mt-7 flex items-end justify-between rounded-2xl bg-mint p-5">
        <div>
          <p className="text-sm text-ink/55">Votre mensualité</p>
          <p className="font-display text-[34px] font-bold leading-none text-brand-700">
            {eur.format(Math.round(mensualite))}<span className="text-[16px] font-medium text-ink/50"> /mois</span>
          </p>
        </div>
      </div>

      <div className="mt-6">
        <Button href="/demande" variant="primary" arrow className="w-full">Faire ma demande</Button>
        <Link href="/simulation" className="mt-3 block text-center text-sm font-medium text-ink/60 transition-colors hover:text-brand-700">
          Simulation détaillée
        </Link>
      </div>
      <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/40">
        Estimation indicative, hors assurance facultative. Un crédit vous engage et doit être remboursé.
      </p>
    </div>
  );
}
