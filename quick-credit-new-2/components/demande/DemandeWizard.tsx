"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { submitForm } from "@/lib/submitForm";
import { ProductIcon, ArrowRight, ArrowUpRight, CheckIcon } from "@/components/ui/icons";
import { PRETS } from "@/data/prets";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const TAEG = 5.9;
const STEPS = ["Votre crédit", "Votre projet", "Votre profil", "Vos coordonnées"];
const SITUATIONS = ["CDI", "CDD / intérim", "Indépendant", "Fonctionnaire", "Retraité", "Autre"];

const field =
  "mt-2 w-full rounded-2xl border border-ink/10 bg-mint px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-brand focus:bg-white";
const label = "text-sm font-medium text-ink/70";

export function DemandeWizard() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [amount, setAmount] = useState(15000);
  const [months, setMonths] = useState(48);
  const [objet, setObjet] = useState("");
  const [situation, setSituation] = useState("");
  const [income, setIncome] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const mensualite = useMemo(() => {
    const r = TAEG / 100 / 12;
    return (amount * r) / (1 - Math.pow(1 + r, -months));
  }, [amount, months]);

  const aPct = ((amount - 500) / (75000 - 500)) * 100;
  const mPct = ((months - 6) / (84 - 6)) * 100;

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 1 && !objet) e.objet = "Choisissez l'objet de votre crédit.";
    if (s === 2) {
      if (!situation) e.situation = "Sélectionnez votre situation.";
      if (!income || Number(income) <= 0) e.income = "Indiquez vos revenus mensuels.";
    }
    if (s === 3) {
      if (!firstName.trim()) e.firstName = "Indiquez votre prénom.";
      if (!lastName.trim()) e.lastName = "Indiquez votre nom.";
      if (!email.trim()) e.email = "Indiquez votre e-mail.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Adresse e-mail invalide.";
      if (!phone.trim()) e.phone = "Indiquez votre téléphone.";
      if (!consent) e.consent = "Merci d'accepter pour continuer.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    setDir(1);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }
  function back() {
    setErrors({});
    setDir(-1);
    setStep((s) => Math.max(s - 1, 0));
  }
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate(3)) return;
    setState("sending");
    const res = await submitForm("demande", {
      amount, months, objet, situation, income, firstName, lastName, email, phone,
    });
    setState(res.ok ? "done" : "error");
    setMsg(res.message);
  }

  const slide = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d > 0 ? -40 : 40 }),
  };

  if (state === "done") {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/5 bg-white p-10 text-center shadow-soft md:p-16">
        <motion.div
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand text-white"
        >
          <CheckIcon className="h-9 w-9" />
        </motion.div>
        <h2 className="display mt-7 text-[30px] md:text-[36px]">Demande envoyée 🎉</h2>
        <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-ink/70">{msg}</p>
        <div className="mx-auto mt-8 max-w-sm rounded-2xl bg-mint p-5 text-left text-[14px] text-ink/70">
          <p className="flex justify-between"><span>Montant</span><span className="font-semibold text-ink">{eur.format(amount)}</span></p>
          <p className="mt-2 flex justify-between"><span>Durée</span><span className="font-semibold text-ink">{months} mois</span></p>
          <p className="mt-2 flex justify-between"><span>Mensualité estimée</span><span className="font-semibold text-brand-700">{eur.format(Math.round(mensualite))}/mois</span></p>
        </div>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-brand">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Rail de progression */}
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <ol className="space-y-1">
            {STEPS.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li key={s} className="flex items-center gap-4 rounded-2xl px-4 py-3" style={active ? { background: "#E6FCF5" } : undefined}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    done ? "bg-brand text-white" : active ? "bg-ink text-white" : "bg-mint-2 text-ink/50"
                  }`}>
                    {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className={`text-[15px] font-medium ${active ? "text-ink" : "text-ink/55"}`}>{s}</span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 rounded-2xl bg-ink p-6 text-white">
            <p className="text-xs uppercase tracking-wide text-white/50">Votre estimation</p>
            <p className="mt-1 font-display text-[30px] font-bold text-brand">{eur.format(Math.round(mensualite))}<span className="text-[14px] font-medium text-white/50">/mois</span></p>
            <p className="mt-2 text-sm text-white/60">{eur.format(amount)} sur {months} mois · TAEG {TAEG.toString().replace(".", ",")} %</p>
          </div>
        </div>
      </aside>

      {/* Contenu */}
      <div className="lg:col-span-8">
        <div className="rounded-[2rem] border border-ink/5 bg-white p-7 shadow-soft md:p-10">
          <p className="text-sm font-medium text-ink/50">Étape {step + 1} / {STEPS.length}</p>
          <h2 className="display mt-1 text-[26px] md:text-[32px]">{STEPS[step]}</h2>

          <form onSubmit={onSubmit} className="mt-8" noValidate>
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>

                  {step === 0 && (
                    <div className="grid gap-8">
                      <div>
                        <div className="flex items-baseline justify-between">
                          <label htmlFor="w-amount" className={label}>Montant souhaité</label>
                          <span className="font-display text-[22px] font-semibold text-ink">{eur.format(amount)}</span>
                        </div>
                        <input id="w-amount" type="range" min={500} max={75000} step={500} value={amount}
                          onChange={(e) => setAmount(Number(e.target.value))} className="range mt-3" aria-valuetext={eur.format(amount)}
                          style={{ background: `linear-gradient(to right, #12B886 ${aPct}%, #E1F5EC ${aPct}%)` }} />
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between">
                          <label htmlFor="w-months" className={label}>Durée de remboursement</label>
                          <span className="font-display text-[22px] font-semibold text-ink">{months} mois</span>
                        </div>
                        <input id="w-months" type="range" min={6} max={84} step={6} value={months}
                          onChange={(e) => setMonths(Number(e.target.value))} className="range mt-3" aria-valuetext={`${months} mois`}
                          style={{ background: `linear-gradient(to right, #12B886 ${mPct}%, #E1F5EC ${mPct}%)` }} />
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div>
                      <p className={label}>Pour quel projet ?*</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {PRETS.map((p) => {
                          const sel = objet === p.title;
                          return (
                            <button key={p.slug} type="button" onClick={() => { setObjet(p.title); setErrors({}); }}
                              aria-pressed={sel}
                              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                                sel ? "border-brand bg-brand-50" : "border-ink/10 bg-white hover:border-brand/40"
                              }`}>
                              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${sel ? "bg-brand text-white" : "bg-mint text-brand-700"}`}>
                                <ProductIcon name={p.icon} className="h-5 w-5" />
                              </span>
                              <span className="text-[15px] font-medium text-ink">{p.short}</span>
                            </button>
                          );
                        })}
                      </div>
                      {errors.objet && <p className="mt-3 text-sm text-coral-600">{errors.objet}</p>}
                    </div>
                  )}

                  {step === 2 && (
                    <div className="grid gap-5">
                      <div>
                        <label htmlFor="w-situation" className={label}>Situation professionnelle*</label>
                        <select id="w-situation" value={situation} onChange={(e) => { setSituation(e.target.value); setErrors({}); }}
                          className={`${field} appearance-none`}>
                          <option value="" disabled>Sélectionner…</option>
                          {SITUATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {errors.situation && <p className="mt-1.5 text-sm text-coral-600">{errors.situation}</p>}
                      </div>
                      <div>
                        <label htmlFor="w-income" className={label}>Revenus nets mensuels du foyer (€)*</label>
                        <input id="w-income" type="number" inputMode="numeric" min={0} value={income}
                          onChange={(e) => { setIncome(e.target.value); setErrors({}); }} className={field} placeholder="2 500" />
                        {errors.income && <p className="mt-1.5 text-sm text-coral-600">{errors.income}</p>}
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="grid gap-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="w-firstName" className={label}>Prénom*</label>
                          <input id="w-firstName" value={firstName} onChange={(e) => { setFirstName(e.target.value); setErrors({}); }} className={field} placeholder="Votre prénom" />
                          {errors.firstName && <p className="mt-1.5 text-sm text-coral-600">{errors.firstName}</p>}
                        </div>
                        <div>
                          <label htmlFor="w-lastName" className={label}>Nom*</label>
                          <input id="w-lastName" value={lastName} onChange={(e) => { setLastName(e.target.value); setErrors({}); }} className={field} placeholder="Votre nom" />
                          {errors.lastName && <p className="mt-1.5 text-sm text-coral-600">{errors.lastName}</p>}
                        </div>
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="w-email" className={label}>E-mail*</label>
                          <input id="w-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} className={field} placeholder="vous@email.fr" />
                          {errors.email && <p className="mt-1.5 text-sm text-coral-600">{errors.email}</p>}
                        </div>
                        <div>
                          <label htmlFor="w-phone" className={label}>Téléphone*</label>
                          <input id="w-phone" type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setErrors({}); }} className={field} placeholder="06 00 00 00 00" />
                          {errors.phone && <p className="mt-1.5 text-sm text-coral-600">{errors.phone}</p>}
                        </div>
                      </div>
                      <label htmlFor="w-consent" className="mt-1 flex items-start gap-3 text-sm leading-relaxed text-ink/70">
                        <input id="w-consent" type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors({}); }} className="mt-1 h-4 w-4 shrink-0 accent-[#12B886]" />
                        <span>J'accepte d'être recontacté(e) par QuickConso et que mes données soient traitées conformément à la politique de confidentialité.</span>
                      </label>
                      {errors.consent && <p className="-mt-2 text-sm text-coral-600">{errors.consent}</p>}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-9 flex items-center justify-between gap-4">
              {step > 0 ? (
                <button type="button" onClick={back} className="inline-flex items-center gap-2 text-[15px] font-medium text-ink/60 transition-colors hover:text-ink">
                  <ArrowRight className="h-4 w-4 rotate-180" /> Précédent
                </button>
              ) : <span />}

              {step < STEPS.length - 1 ? (
                <button type="button" onClick={next} className="group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-medium text-white shadow-soft transition-colors hover:bg-brand-700">
                  Continuer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              ) : (
                <button type="submit" disabled={state === "sending"} className="group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-medium text-white shadow-soft transition-colors hover:bg-brand-700 disabled:opacity-60">
                  {state === "sending" ? "Envoi…" : "Envoyer ma demande"}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              )}
            </div>
            {state === "error" && <p className="mt-4 text-sm text-coral-600" role="status">{msg}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
