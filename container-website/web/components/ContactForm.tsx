"use client";

import { useState, type FormEvent } from "react";
import { cn } from "@/components/ui";

const FIELD =
  "mt-1.5 w-full rounded-sm border border-line-strong bg-surface-raised px-3 text-ink outline-none transition-colors placeholder:text-ink-muted hover:border-ink-muted focus:border-focus";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        form.reset();
        setSent(true);
      } else {
        setError(data.error || "L'envoi a échoué. Réessayez ou appelez-nous.");
      }
    } catch {
      setError("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <div role="status" className="rounded-md border border-line bg-accent-soft p-6">
        <h2 className="t-h4 text-ink">Merci, votre demande est envoyée</h2>
        <p className="t-body mt-2 text-ink-muted">
          Notre équipe vous recontacte sous 24 h ouvrées.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="t-label mt-4 text-link hover:underline"
        >
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="t-label text-ink">Nom</span>
          <input required name="nom" autoComplete="name" className={cn(FIELD, "h-12 t-body")} />
        </label>
        <label className="block">
          <span className="t-label text-ink">Téléphone</span>
          <input name="telephone" type="tel" autoComplete="tel" className={cn(FIELD, "h-12 t-body")} />
        </label>
      </div>

      <label className="block">
        <span className="t-label text-ink">E-mail</span>
        <input required name="email" type="email" autoComplete="email" className={cn(FIELD, "h-12 t-body")} />
      </label>

      <label className="block">
        <span className="t-label text-ink">Votre besoin</span>
        <select name="besoin" defaultValue="" className={cn(FIELD, "h-12 t-body cursor-pointer")}>
          <option value="" disabled>Choisir…</option>
          <option>Achat d'un conteneur</option>
          <option>Location</option>
          <option>Transport</option>
          <option>Aménagement / personnalisation</option>
          <option>Autre</option>
        </select>
      </label>

      <label className="block">
        <span className="t-label text-ink">Message</span>
        <textarea
          name="message"
          rows={5}
          placeholder="Décrivez votre besoin : type de conteneur, ville de livraison, délai…"
          className={cn(FIELD, "t-body resize-y py-2.5")}
        />
      </label>

      {/* Honeypot: hidden from people and screen readers, filled by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {error && (
        <p role="alert" className="t-body-sm rounded-sm bg-danger-soft px-3 py-2 text-danger-ink">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 font-display text-[17px] font-semibold uppercase leading-none tracking-[0.05em] text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-50",
          loading && "cursor-wait"
        )}
      >
        {loading ? "Envoi…" : "Envoyer ma demande"}
      </button>
      <p className="t-caption text-ink-muted">Réponse sous 24 h ouvrées. Vos données ne sont utilisées que pour traiter votre demande.</p>
    </form>
  );
}
