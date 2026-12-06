"use client";

import { useState } from "react";
import { submitForm } from "@/lib/submitForm";
import { ArrowUpRight } from "@/components/ui/icons";

const PROJECT_TYPES = [
  "Achat résidence principale",
  "Premier achat (primo-accédant)",
  "Investissement locatif",
  "Rachat / regroupement de crédits",
  "Renégociation de prêt",
  "Prêt relais",
  "Prêt travaux / rénovation",
  "Assurance emprunteur",
  "Autre",
];

const field =
  "mt-2 w-full border border-ice-2 bg-white px-4 py-3 text-[15px] text-navy outline-none transition-colors placeholder:text-navy/40 focus:border-blue-brand";
const label = "text-sm font-medium text-navy/70";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();

    const nextErrors: typeof errors = {};
    if (!name) nextErrors.name = "Merci d'indiquer votre nom complet.";
    if (!email) nextErrors.email = "Merci d'indiquer votre e-mail.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      nextErrors.email = "Saisissez une adresse e-mail valide.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setState("sending");
    const res = await submitForm("contact", {
      name,
      email,
      phone: data.get("phone"),
      projectType: data.get("projectType"),
      message: data.get("message"),
    });
    setState(res.ok ? "done" : "error");
    setMsg(res.message);
    if (res.ok) (e.target as HTMLFormElement).reset();
  }

  if (state === "done") {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center border border-ice-2 bg-ice p-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-brand text-white">
          ✓
        </div>
        <h3 className="mt-5 text-[22px] font-medium text-navy">Message envoyé</h3>
        <p className="mt-2 max-w-sm text-[15px] text-navy/70">{msg}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Nom complet*</label>
          <input id="name" name="name" className={field} placeholder="Votre nom" aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1.5 text-sm text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className={label}>E-mail*</label>
          <input id="email" name="email" type="email" className={field} placeholder="vous@email.fr" aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={label}>Téléphone</label>
          <input id="phone" name="phone" type="tel" className={field} placeholder="06 00 00 00 00" />
        </div>
        <div>
          <label htmlFor="projectType" className={label}>Votre projet</label>
          <select id="projectType" name="projectType" defaultValue="" className={`${field} appearance-none`}>
            <option value="" disabled>Sélectionner…</option>
            {PROJECT_TYPES.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={label}>Message</label>
        <textarea id="message" name="message" rows={5} className={field} placeholder="Décrivez votre projet en quelques mots…" />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={state === "sending"}
          className="group inline-flex items-center gap-2 bg-blue-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-navy disabled:opacity-60"
        >
          {state === "sending" ? "Envoi…" : "Envoyer le message"}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
        {state === "error" && (
          <p className="text-sm text-red-600" role="status">{msg}</p>
        )}
      </div>
    </form>
  );
}
