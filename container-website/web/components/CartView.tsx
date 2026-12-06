"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { parsePriceToCents, formatEUR } from "@/lib/price";
import { Button, cn } from "@/components/ui";

const FIELD =
  "mt-1.5 h-11 w-full rounded-sm border border-line-strong bg-surface-raised px-3 t-body text-ink outline-none transition-colors placeholder:text-ink-muted hover:border-ink-muted focus:border-focus";

function Stepper({ qty, onDec, onInc }: { qty: number; onDec: () => void; onInc: () => void }) {
  return (
    <div className="inline-flex items-center rounded-sm border border-line-strong">
      <button type="button" onClick={onDec} aria-label="Diminuer la quantité" className="grid h-9 w-9 place-items-center text-lg text-ink transition-colors hover:bg-surface-sunken">
        −
      </button>
      <span className="tnum w-9 text-center t-label text-ink">{qty}</span>
      <button type="button" onClick={onInc} aria-label="Augmenter la quantité" className="grid h-9 w-9 place-items-center text-lg text-ink transition-colors hover:bg-surface-sunken">
        +
      </button>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto flex max-w-prose flex-col items-center rounded-md border border-line bg-surface-raised p-10 text-center shadow-sm">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}
        strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12 text-ink-muted" aria-hidden>
        <path d="M6 6h15l-1.5 9h-12zM6 6 5 3H2m4 3 1 12m0 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm10 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
      </svg>
      <h2 className="t-h3 mt-4 text-ink">Votre panier est vide</h2>
      <p className="t-body mt-2 text-ink-muted">Parcourez le stock et ajoutez le conteneur qui vous convient.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button href="/nos-conteneurs">Voir le stock</Button>
        <Button href="/contact" variant="secondary">Demander un devis</Button>
      </div>
    </div>
  );
}

export default function CartView() {
  const { items, count, setQty, remove, clear, subtotalCents } = useCart();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) return <EmptyCart />;

  async function pay() {
    setError(null);
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      setError("Renseignez votre prénom, votre nom et votre e-mail pour payer.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ slug: i.slug, qty: i.qty })), customer: form }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error || "Le paiement n'est pas disponible pour le moment.");
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    }
    setLoading(false);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:items-start lg:gap-12">
      {/* Items */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="t-h3 text-ink">
            {count} article{count > 1 ? "s" : ""}
          </h2>
          <button type="button" onClick={clear} className="t-label text-ink-muted transition-colors hover:text-danger">
            Vider le panier
          </button>
        </div>

        <ul className="mt-5 space-y-4">
          {items.map((it) => (
            <li key={it.slug} className="flex gap-4 rounded-md border border-line bg-surface-raised p-4 shadow-sm">
              <Link href={it.href} className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-sm border border-line bg-surface-sunken sm:w-32">
                <Image src={it.image} alt={it.name} fill className="object-cover" sizes="128px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Link href={it.href} className="block">
                    <h3 className="t-h4 text-ink transition-colors hover:text-link">{it.name}</h3>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(it.slug)}
                    aria-label={`Retirer ${it.name}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-sm text-ink-muted transition-colors hover:bg-surface-sunken hover:text-danger"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-4 w-4" aria-hidden>
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="t-data mt-1 text-ink-muted">{it.price} HT</div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <Stepper qty={it.qty} onDec={() => setQty(it.slug, it.qty - 1)} onInc={() => setQty(it.slug, it.qty + 1)} />
                  <span className="tnum font-display text-[20px] font-bold text-ink">
                    {formatEUR(parsePriceToCents(it.price) * it.qty)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <Link href="/nos-conteneurs" className="t-label mt-6 inline-flex text-link hover:underline">
          ← Continuer mes achats
        </Link>
      </div>

      {/* Summary + customer */}
      <aside className="rounded-md border border-line bg-surface-raised p-6 shadow-sm lg:sticky lg:top-24 md:p-7">
        <h2 className="t-h3 text-ink">Récapitulatif</h2>
        <div className="mt-4 flex items-center justify-between border-y border-line py-4">
          <span className="t-body text-ink-muted">Sous-total HT</span>
          <span className="tnum font-display text-[26px] font-bold text-ink">{formatEUR(subtotalCents)}</span>
        </div>
        <p className="t-caption mt-3 text-ink-muted">Livraison calculée selon la distance. TVA en sus.</p>

        <div className="mt-6 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="t-label text-ink">Prénom</span>
              <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} autoComplete="given-name" className={FIELD} />
            </label>
            <label className="block">
              <span className="t-label text-ink">Nom</span>
              <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} autoComplete="family-name" className={FIELD} />
            </label>
          </div>
          <label className="block">
            <span className="t-label text-ink">E-mail</span>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" className={FIELD} />
          </label>
        </div>

        {error && (
          <p role="alert" className="t-body-sm mt-4 rounded-sm bg-danger-soft px-3 py-2 text-danger-ink">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={pay}
          disabled={loading}
          className={cn(
            "mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 font-display text-[17px] font-semibold uppercase tracking-[0.05em] text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-50",
            loading && "cursor-wait"
          )}
        >
          {loading ? "Patientez…" : "Payer ma commande"}
        </button>
        <p className="t-caption mt-3 text-center text-ink-muted">Paiement par virement bancaire sécurisé via Bridge.</p>
      </aside>
    </div>
  );
}
