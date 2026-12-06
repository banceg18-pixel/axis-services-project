"use client";

import { useMemo, useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowUpRight } from "@/components/ui/icons";
import { DemandeModal } from "@/components/demande/DemandeModal";

const eur = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function Range({
  id, label, min, max, step, value, onChange, format,
}: {
  id: string; label: string; min: number; max: number; step: number;
  value: number; onChange: (v: number) => void; format: (v: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-navy/60">{label}</label>
        <span className="font-geist text-[20px] font-medium text-navy">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-3"
        style={{ background: `linear-gradient(to right, #012988 ${pct}%, #EDF3FF ${pct}%)` }}
        aria-valuetext={format(value)}
      />
      <div className="mt-1.5 flex justify-between text-xs text-navy/40">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export function Simulator({
  id,
  className = "",
  withHeader = true,
}: {
  id?: string;
  className?: string;
  withHeader?: boolean;
}) {
  const [amount, setAmount] = useState(250000);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(3.4);
  const [open, setOpen] = useState(false);

  const { mensualite, total, interets } = useMemo(() => {
    const n = years * 12;
    const r = rate / 100 / 12;
    const m = r === 0 ? amount / n : (amount * r) / (1 - Math.pow(1 + r, -n));
    const t = m * n;
    return { mensualite: m, total: t, interets: t - amount };
  }, [amount, years, rate]);

  const pctCapital = Math.round((amount / total) * 100);

  return (
    <section id={id} className={`scroll-mt-24 bg-ice ${className}`}>
      <div className="container-x py-20 md:py-28">
        {withHeader && (
          <div className="max-w-3xl">
            <SectionLabel>Simulateur</SectionLabel>
            <h2 className="h-display mt-5 text-[30px] md:text-[44px]">
              Estimez votre mensualité en quelques secondes
            </h2>
            <p className="mt-5 text-[18px] leading-relaxed text-navy/80">
              Ajustez le montant, la durée et le taux. Un conseiller affine ensuite votre
              projet gratuitement, puis crée votre dossier.
            </p>
          </div>
        )}

        <div className="mt-12 grid overflow-hidden rounded-2xl border border-ice-2 bg-white shadow-sm lg:grid-cols-2">
          {/* Contrôles */}
          <div className="flex flex-col gap-9 p-8 md:p-10">
            <Range id="sim-amount" label="Montant du prêt" min={20000} max={1000000} step={5000}
              value={amount} onChange={setAmount} format={(v) => eur.format(v)} />

            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-navy/60">Durée</span>
                <span className="font-geist text-[20px] font-medium text-navy">{years} ans</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {[10, 15, 20, 25].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYears(y)}
                    aria-pressed={years === y}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      years === y ? "bg-blue-brand text-white" : "bg-ice-2 text-navy/70 hover:bg-navy/10"
                    }`}
                  >
                    {y} ans
                  </button>
                ))}
              </div>
              <input id="sim-years" type="range" min={5} max={30} step={1} value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="range mt-4"
                style={{ background: `linear-gradient(to right, #012988 ${((years - 5) / 25) * 100}%, #EDF3FF ${((years - 5) / 25) * 100}%)` }}
                aria-label="Durée en années" aria-valuetext={`${years} ans`} />
            </div>

            <Range id="sim-rate" label="Taux annuel (hors assurance)" min={0.5} max={6} step={0.1}
              value={rate} onChange={setRate}
              format={(v) => `${v.toFixed(1).replace(".", ",")} %`} />
          </div>

          {/* Résultat */}
          <div className="flex flex-col justify-between bg-navy p-8 text-white md:p-10">
            <div>
              <p className="text-sm uppercase tracking-wide text-white/50">Mensualité estimée</p>
              <p className="mt-2 font-geist text-[46px] font-medium leading-none md:text-[56px]">
                {eur.format(Math.round(mensualite))}
                <span className="text-[18px] font-normal text-white/60"> /mois</span>
              </p>

              {/* Répartition capital / intérêts */}
              <div className="mt-8">
                <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="bg-white" style={{ width: `${pctCapital}%` }} />
                  <div className="bg-blue-brand" style={{ width: `${100 - pctCapital}%` }} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-[14px]">
                  <div>
                    <span className="flex items-center gap-2 text-white/60">
                      <span className="h-2.5 w-2.5 rounded-full bg-white" /> Capital
                    </span>
                    <p className="mt-1 font-medium">{eur.format(amount)}</p>
                  </div>
                  <div>
                    <span className="flex items-center gap-2 text-white/60">
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-brand" /> Intérêts
                    </span>
                    <p className="mt-1 font-medium">{eur.format(Math.round(interets))}</p>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[15px]">
                  <span className="text-white/60">Coût total du crédit</span>
                  <span className="font-medium">{eur.format(Math.round(total))}</span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-6 py-3.5 text-[15px] font-medium text-navy transition-colors hover:bg-ice-2"
              >
                Créer mon dossier
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <p className="mt-4 text-xs leading-relaxed text-white/40">
                Estimation indicative hors assurance et frais annexes, sans valeur
                contractuelle. Un crédit vous engage et doit être remboursé.
              </p>
            </div>
          </div>
        </div>
      </div>

      <DemandeModal
        open={open}
        onClose={() => setOpen(false)}
        initial={{ projectType: "Achat résidence principale", amount: String(amount) }}
      />
    </section>
  );
}
