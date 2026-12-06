"use client";

import { useState } from "react";
import { submitForm } from "@/lib/submitForm";
import { ArrowRight } from "@/components/ui/icons";

const SUBJECTS = ["Prêt personnel", "Prêt auto", "Prêt travaux", "Rachat de crédits", "Autre"];

const field =
  "mt-2 w-full rounded-2xl border border-ink/10 bg-mint px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-brand focus:bg-white";
const label = "text-sm font-medium text-ink/70";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const next: typeof errors = {};
    if (!name) next.name = "Indiquez votre nom.";
    if (!email) next.email = "Indiquez votre e-mail.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Adresse e-mail invalide.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setState("sending");
    const res = await submitForm("contact", {
      name, email, phone: data.get("phone"), subject: data.get("subject"), message: data.get("message"),
    });
    setState(res.ok ? "done" : "error");
    setMsg(res.message);
    if (res.ok) (e.target as HTMLFormElement).reset();
  }

  if (state === "done") {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl bg-mint p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-[22px] text-white">✓</div>
        <h3 className="mt-5 font-display text-[22px] font-semibold text-ink">Message envoyé</h3>
        <p className="mt-2 max-w-sm text-[15px] text-ink/65">{msg}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Nom complet*</label>
          <input id="name" name="name" className={field} placeholder="Votre nom" aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1.5 text-sm text-coral-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className={label}>E-mail*</label>
          <input id="email" name="email" type="email" className={field} placeholder="vous@email.fr" aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1.5 text-sm text-coral-600">{errors.email}</p>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={label}>Téléphone</label>
          <input id="phone" name="phone" type="tel" className={field} placeholder="06 00 00 00 00" />
        </div>
        <div>
          <label htmlFor="subject" className={label}>Sujet</label>
          <select id="subject" name="subject" defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled>Choisir…</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className={label}>Message</label>
        <textarea id="message" name="message" rows={5} className={field} placeholder="Comment pouvons-nous vous aider ?" />
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={state === "sending"}
          className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-medium text-white shadow-soft transition-colors hover:bg-brand-700 disabled:opacity-60">
          {state === "sending" ? "Envoi…" : "Envoyer le message"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
        {state === "error" && <p className="text-sm text-coral-600" role="status">{msg}</p>}
      </div>
    </form>
  );
}
