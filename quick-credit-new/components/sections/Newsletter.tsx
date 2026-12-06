"use client";

import { useState } from "react";
import { submitForm } from "@/lib/submitForm";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowUpRight } from "@/components/ui/icons";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setMsg("Merci de saisir une adresse e-mail valide.");
      return;
    }
    setState("sending");
    const res = await submitForm("newsletter", { email });
    setState(res.ok ? "done" : "error");
    setMsg(res.message);
    if (res.ok) setEmail("");
  }

  return (
    <div className="bg-navy px-8 py-12 text-white md:px-12 md:py-14">
      <SectionLabel tone="white">Newsletter</SectionLabel>
      <h2 className="h-display mt-5 text-white text-[26px] md:text-[34px]">
        Restez informé sur le crédit immobilier
      </h2>
      <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/70">
        Recevez nos conseils, l'évolution des taux et nos actualités, directement
        dans votre boîte mail.
      </p>

      <form onSubmit={onSubmit} className="mt-8 max-w-lg" noValidate>
        <label htmlFor="nl-email" className="text-sm font-medium text-white/60">
          E-mail*
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="nl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@email.fr"
            className="w-full border border-white/20 bg-white/5 px-4 py-3 text-[15px] text-white outline-none placeholder:text-white/40 focus:border-white"
          />
          <button
            type="submit"
            disabled={state === "sending"}
            className="group inline-flex shrink-0 items-center justify-center gap-2 bg-white px-6 py-3 text-[15px] font-medium text-navy transition-colors hover:bg-ice-2 disabled:opacity-60"
          >
            {state === "sending" ? "Inscription…" : "S'inscrire"}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
        {state !== "idle" && state !== "sending" && (
          <p
            className={`mt-3 text-sm ${state === "done" ? "text-white" : "text-red-300"}`}
            role="status"
          >
            {msg}
          </p>
        )}
      </form>
    </div>
  );
}
