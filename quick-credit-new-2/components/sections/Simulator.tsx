"use client";

import { useMemo, useState } from "react";
import { SectionHeading } from "./SectionHeading";
import { Button } from "@/components/ui/Button";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function Slider({
  id, label, min, max, step, value, onChange, format,
}: {
  id: string; label: string; min: number; max: number; step: number;
  value: number; onChange: (v: number) => void; format: (v: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-ink/60">{label}</label>
        <span className="font-display text-[20px] font-semibold text-ink">{format(value)}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="range mt-3"
        aria-valuetext={format(value)}
        style={{ background: `linear-gradient(to right, #12B886 ${pct}%, #E1F5EC ${pct}%)` }} />
    </div>
  );
}

export function Simulator({ id, withHeader = true }: { id?: string; withHeader?: boolean }) {
  const [amount, setAmount] = useState(18000);
  const [months, setMonths] = useState(48);
  const [taeg, setTaeg] = useState(5.9);

  const { mensualite, total, interets, pct } = useMemo(() => {
    const r = taeg / 100 / 12;
    const m = r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
    const t = m * months;
    return { mensualite: m, total: t, interets: t - amount, pct: Math.round((amount / t) * 100) };
  }, [amount, months, taeg]);

  return (
    <section id={id} className="scroll-mt-28 bg-mint">
      <div className="container-x py-20 md:py-28">
        {withHeader && (
          <SectionHeading
            eyebrow="Simulateur"
            title="Combien ça coûte ? Voyez en temps réel"
            subtitle="Faites glisser, comparez, décidez. Aucune inscription, aucun engagement."
          />
        )}

        <div className="mt-12 grid overflow-hidden rounded-[2rem] bg-white shadow-soft lg:grid-cols-5">
          {/* Contrôles */}
          <div className="flex flex-col gap-8 p-8 md:p-10 lg:col-span-3">
            <Slider id="sim-amount" label="Montant" min={500} max={75000} step={500}
              value={amount} onChange={setAmount} format={(v) => eur.format(v)} />
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink/60">Durée</span>
                <span className="font-display text-[20px] font-semibold text-ink">{months} mois</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[12, 24, 48, 72].map((m) => (
                  <button key={m} type="button" onClick={() => setMonths(m)} aria-pressed={months === m}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      months === m ? "bg-brand text-white" : "bg-mint-2 text-ink/70 hover:bg-brand-50"
                    }`}>
                    {m} mois
                  </button>
                ))}
              </div>
              <input id="sim-months" type="range" min={6} max={84} step={6} value={months}
                onChange={(e) => setMonths(Number(e.target.value))} className="range mt-4"
                aria-label="Durée en mois" aria-valuetext={`${months} mois`}
                style={{ background: `linear-gradient(to right, #12B886 ${((months - 6) / 78) * 100}%, #E1F5EC ${((months - 6) / 78) * 100}%)` }} />
            </div>
            <Slider id="sim-taeg" label="TAEG" min={2} max={12} step={0.1}
              value={taeg} onChange={setTaeg} format={(v) => `${v.toFixed(1).replace(".", ",")} %`} />
          </div>

          {/* Résultat */}
          <div className="flex flex-col items-center justify-center gap-6 bg-ink p-8 text-white md:p-10 lg:col-span-2">
            <div className="relative flex h-44 w-44 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(#12B886 ${pct}%, rgba(255,255,255,0.14) 0)` }}>
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-ink text-center">
                <span className="text-[11px] uppercase tracking-wide text-white/50">par mois</span>
                <span className="font-display text-[26px] font-bold leading-none text-brand">{eur.format(Math.round(mensualite))}</span>
              </div>
            </div>
            <div className="w-full space-y-2 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-white/60"><span className="h-2.5 w-2.5 rounded-full bg-brand" /> Capital</span>
                <span className="font-medium">{eur.format(amount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-white/60"><span className="h-2.5 w-2.5 rounded-full bg-white/25" /> Intérêts</span>
                <span className="font-medium">{eur.format(Math.round(interets))}</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <span className="text-white/60">Coût total</span>
                <span className="font-medium">{eur.format(Math.round(total))}</span>
              </div>
            </div>
            <Button href="/demande" variant="light" arrow className="w-full">Faire ma demande</Button>
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-relaxed text-ink/45">
          Estimation indicative hors assurance facultative et sans valeur contractuelle. Un crédit vous engage et doit être remboursé.
        </p>
      </div>
    </section>
  );
}
