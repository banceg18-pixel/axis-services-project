"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { submitForm } from "@/lib/submitForm";
import { ArrowRight, ArrowUpRight, CloseIcon } from "@/components/ui/icons";

const PROJECT_TYPES = [
  "Achat résidence principale",
  "Premier achat (primo-accédant)",
  "Investissement locatif",
  "Rachat / regroupement de crédits",
  "Renégociation de prêt",
  "Prêt relais",
  "Prêt travaux / rénovation",
];
const SITUATIONS = [
  "CDI",
  "CDD / intérim",
  "Indépendant / profession libérale",
  "Fonctionnaire",
  "Chef d'entreprise",
  "Retraité",
  "Autre",
];

const STEPS = ["Votre projet", "Votre profil", "Vos coordonnées"];

const field =
  "mt-2 w-full rounded-lg border border-ice-2 bg-white px-4 py-3 text-[15px] text-navy outline-none transition-colors placeholder:text-navy/40 focus:border-blue-brand";
const label = "text-sm font-medium text-navy/70";

export type DemandeInitial = { projectType?: string; amount?: string };

type Form = {
  projectType: string;
  amount: string;
  apport: string;
  situation: string;
  income: string;
  charges: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  consent: boolean;
};

const EMPTY: Form = {
  projectType: "", amount: "", apport: "", situation: "", income: "",
  charges: "", firstName: "", lastName: "", email: "", phone: "", consent: false,
};

export function DemandeModal({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: DemandeInitial;
}) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  // Réinitialise et pré-remplit à chaque ouverture
  useEffect(() => {
    if (open) {
      setStep(0);
      setDir(1);
      setErrors({});
      setState("idle");
      setMsg("");
      setForm({ ...EMPTY, projectType: initial?.projectType ?? "", amount: initial?.amount ?? "" });
    }
  }, [open, initial?.projectType, initial?.amount]);

  // Esc + verrou du défilement
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const set = (k: keyof Form, v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  function validate(current: number): boolean {
    const e: Record<string, string> = {};
    if (current === 0) {
      if (!form.projectType) e.projectType = "Sélectionnez votre type de projet.";
      if (!form.amount || Number(form.amount) <= 0) e.amount = "Indiquez le montant de votre projet.";
    }
    if (current === 1) {
      if (!form.situation) e.situation = "Sélectionnez votre situation.";
      if (!form.income || Number(form.income) <= 0) e.income = "Indiquez vos revenus mensuels.";
    }
    if (current === 2) {
      if (!form.firstName.trim()) e.firstName = "Indiquez votre prénom.";
      if (!form.lastName.trim()) e.lastName = "Indiquez votre nom.";
      if (!form.email.trim()) e.email = "Indiquez votre e-mail.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Saisissez une adresse e-mail valide.";
      if (!form.phone.trim()) e.phone = "Indiquez votre téléphone.";
      if (!form.consent) e.consent = "Merci d'accepter pour être recontacté.";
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
    if (!validate(2)) return;
    setState("sending");
    const res = await submitForm("financing", { ...form });
    setState(res.ok ? "done" : "error");
    setMsg(res.message);
  }

  const slide = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d > 0 ? 48 : -48 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d > 0 ? -48 : 48 }),
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-navy/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Demande de financement"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="relative my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-navy/60 transition-colors hover:bg-ice hover:text-navy"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            {state === "done" ? (
              <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
                <motion.div
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-brand text-[26px] text-white"
                >
                  ✓
                </motion.div>
                <h3 className="mt-6 text-[26px] font-medium text-navy">Dossier créé</h3>
                <p className="mt-3 max-w-md text-[16px] leading-relaxed text-navy/70">{msg}</p>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-navy/60">
                  Un e-mail de confirmation vient de vous être envoyé. Nos conseillers
                  étudient votre demande et reviennent vers vous dans les meilleurs délais.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-navy px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-blue-brand"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <div className="p-7 md:p-9">
                <p className="text-sm font-medium uppercase tracking-wide text-blue-brand">
                  Demande de financement
                </p>
                <h3 className="mt-1 text-[22px] font-medium text-navy md:text-[26px]">
                  {STEPS[step]}
                </h3>

                {/* Progression */}
                <div className="mt-5 flex items-center gap-2" aria-hidden>
                  {STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                        i <= step ? "bg-blue-brand" : "bg-ice-2"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-navy/50">Étape {step + 1} sur {STEPS.length}</p>

                <form onSubmit={onSubmit} className="mt-6" noValidate>
                  <div className="relative overflow-hidden">
                    <AnimatePresence mode="wait" custom={dir}>
                      <motion.div
                        key={step}
                        custom={dir}
                        variants={slide}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {step === 0 && (
                          <div className="grid gap-5">
                            <div>
                              <label htmlFor="d-projectType" className={label}>Type de projet*</label>
                              <select id="d-projectType" value={form.projectType}
                                onChange={(e) => set("projectType", e.target.value)}
                                className={`${field} appearance-none`}>
                                <option value="" disabled>Sélectionner…</option>
                                {PROJECT_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
                              </select>
                              {errors.projectType && <p className="mt-1.5 text-sm text-red-600">{errors.projectType}</p>}
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="d-amount" className={label}>Montant du projet (€)*</label>
                                <input id="d-amount" type="number" inputMode="numeric" min={0} value={form.amount}
                                  onChange={(e) => set("amount", e.target.value)} className={field} placeholder="250 000" />
                                {errors.amount && <p className="mt-1.5 text-sm text-red-600">{errors.amount}</p>}
                              </div>
                              <div>
                                <label htmlFor="d-apport" className={label}>Apport (€)</label>
                                <input id="d-apport" type="number" inputMode="numeric" min={0} value={form.apport}
                                  onChange={(e) => set("apport", e.target.value)} className={field} placeholder="30 000" />
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 1 && (
                          <div className="grid gap-5">
                            <div>
                              <label htmlFor="d-situation" className={label}>Situation professionnelle*</label>
                              <select id="d-situation" value={form.situation}
                                onChange={(e) => set("situation", e.target.value)}
                                className={`${field} appearance-none`}>
                                <option value="" disabled>Sélectionner…</option>
                                {SITUATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                              {errors.situation && <p className="mt-1.5 text-sm text-red-600">{errors.situation}</p>}
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="d-income" className={label}>Revenus nets du foyer (€/mois)*</label>
                                <input id="d-income" type="number" inputMode="numeric" min={0} value={form.income}
                                  onChange={(e) => set("income", e.target.value)} className={field} placeholder="4 500" />
                                {errors.income && <p className="mt-1.5 text-sm text-red-600">{errors.income}</p>}
                              </div>
                              <div>
                                <label htmlFor="d-charges" className={label}>Crédits en cours (€/mois)</label>
                                <input id="d-charges" type="number" inputMode="numeric" min={0} value={form.charges}
                                  onChange={(e) => set("charges", e.target.value)} className={field} placeholder="0" />
                              </div>
                            </div>
                          </div>
                        )}

                        {step === 2 && (
                          <div className="grid gap-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="d-firstName" className={label}>Prénom*</label>
                                <input id="d-firstName" value={form.firstName}
                                  onChange={(e) => set("firstName", e.target.value)} className={field} placeholder="Votre prénom" />
                                {errors.firstName && <p className="mt-1.5 text-sm text-red-600">{errors.firstName}</p>}
                              </div>
                              <div>
                                <label htmlFor="d-lastName" className={label}>Nom*</label>
                                <input id="d-lastName" value={form.lastName}
                                  onChange={(e) => set("lastName", e.target.value)} className={field} placeholder="Votre nom" />
                                {errors.lastName && <p className="mt-1.5 text-sm text-red-600">{errors.lastName}</p>}
                              </div>
                            </div>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <div>
                                <label htmlFor="d-email" className={label}>E-mail*</label>
                                <input id="d-email" type="email" value={form.email}
                                  onChange={(e) => set("email", e.target.value)} className={field} placeholder="vous@email.fr" />
                                {errors.email && <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>}
                              </div>
                              <div>
                                <label htmlFor="d-phone" className={label}>Téléphone*</label>
                                <input id="d-phone" type="tel" value={form.phone}
                                  onChange={(e) => set("phone", e.target.value)} className={field} placeholder="06 00 00 00 00" />
                                {errors.phone && <p className="mt-1.5 text-sm text-red-600">{errors.phone}</p>}
                              </div>
                            </div>
                            <label htmlFor="d-consent" className="mt-1 flex items-start gap-3 text-sm leading-relaxed text-navy/70">
                              <input id="d-consent" type="checkbox" checked={form.consent}
                                onChange={(e) => set("consent", e.target.checked)}
                                className="mt-1 h-4 w-4 shrink-0 accent-[#012988]" />
                              <span>
                                J'accepte d'être recontacté(e) par QuickConfort et que mes données
                                soient traitées conformément à la politique de confidentialité.
                              </span>
                            </label>
                            {errors.consent && <p className="-mt-2 text-sm text-red-600">{errors.consent}</p>}
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Navigation */}
                  <div className="mt-8 flex items-center justify-between gap-4">
                    {step > 0 ? (
                      <button type="button" onClick={back}
                        className="inline-flex items-center gap-2 text-[15px] font-medium text-navy/60 transition-colors hover:text-navy">
                        <ArrowRight className="h-4 w-4 rotate-180" /> Précédent
                      </button>
                    ) : <span />}

                    {step < STEPS.length - 1 ? (
                      <button type="button" onClick={next}
                        className="group inline-flex items-center gap-2 rounded-lg bg-blue-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-navy">
                        Continuer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ) : (
                      <button type="submit" disabled={state === "sending"}
                        className="group inline-flex items-center gap-2 rounded-lg bg-blue-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-navy disabled:opacity-60">
                        {state === "sending" ? "Envoi…" : "Créer mon dossier"}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    )}
                  </div>
                  {state === "error" && <p className="mt-4 text-sm text-red-600" role="status">{msg}</p>}
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
