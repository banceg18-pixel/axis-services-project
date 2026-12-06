"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatEUR } from "@/lib/price";
import { cn } from "@/components/ui";

const BANKS = [
  "BNP Paribas",
  "Crédit Agricole",
  "Société Générale",
  "La Banque Postale",
  "Crédit Mutuel",
  "Boursorama",
];

export default function PaymentSimulation({ orderRef }: { orderRef: string }) {
  const router = useRouter();
  const { items, subtotalCents } = useCart();
  const [bank, setBank] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  if (processing) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-md border border-line bg-surface-raised p-10 text-center shadow-sm">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-line border-t-primary" aria-hidden />
        <h2 className="t-h4 mt-5 text-ink">Connexion à votre banque…</h2>
        <p className="t-body mt-2 text-ink-muted">Validation du virement en cours. Ne fermez pas cette page.</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-prose flex-col items-center rounded-md border border-line bg-surface-raised p-10 text-center shadow-sm">
        <h2 className="t-h3 text-ink">Aucune commande à régler</h2>
        <p className="t-body mt-2 text-ink-muted">Votre panier est vide.</p>
        <Link href="/nos-conteneurs" className="t-label mt-5 text-link hover:underline">Voir le stock →</Link>
      </div>
    );
  }

  function confirm() {
    if (!bank) return;
    setProcessing(true);
    window.setTimeout(() => {
      router.push(`/commande/confirmation?ref=${encodeURIComponent(orderRef)}`);
    }, 1900);
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-md bg-hazard-soft px-4 py-3">
        <p className="t-body-sm text-hazard-ink">
          <strong>Mode simulation</strong> — aucun paiement réel n'est effectué. Branchez vos clés Bridge pour activer le virement.
        </p>
      </div>

      <div className="mt-4 rounded-md border border-line bg-surface-raised p-6 shadow-sm md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <h2 className="t-h4 text-ink">Paiement par virement</h2>
            <p className="t-caption mt-1 text-ink-muted">Sécurisé via Bridge · {orderRef}</p>
          </div>
          <div className="text-right">
            <div className="tnum font-display text-[24px] font-bold leading-none text-ink">
              {formatEUR(subtotalCents)}
            </div>
            <div className="t-caption text-ink-muted">À régler</div>
          </div>
        </div>

        <p className="t-label mt-6 text-ink">Sélectionnez votre banque</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {BANKS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBank(b)}
              aria-pressed={bank === b}
              className={cn(
                "rounded-sm border px-4 py-3 text-left transition-colors",
                bank === b
                  ? "border-primary bg-primary-soft text-ink ring-1 ring-primary/30"
                  : "border-line bg-surface-raised text-ink hover:border-ink-muted"
              )}
            >
              <span className="t-label">{b}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={confirm}
          disabled={!bank}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 font-display text-[17px] font-semibold uppercase tracking-[0.05em] text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-50"
        >
          Confirmer le paiement
        </button>

        <div className="mt-4 text-center">
          <Link href="/panier" className="t-label text-ink-muted hover:text-link">Annuler et revenir au panier</Link>
        </div>
      </div>
    </div>
  );
}
