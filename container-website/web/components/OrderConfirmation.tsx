"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui";

export default function OrderConfirmation({ orderRef }: { orderRef?: string }) {
  const { clear } = useCart();

  // The payment succeeded (Bridge/simulation redirected back) — empty the cart.
  useEffect(() => {
    clear();
  }, [clear]);

  return (
    <div className="mx-auto flex max-w-prose flex-col items-center rounded-md border border-line bg-surface-raised p-10 text-center shadow-sm">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-accent text-on-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
          strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h2 className="t-h3 mt-4 text-ink">Merci pour votre commande</h2>
      {orderRef && <p className="t-code mt-2 text-ink-muted">Référence : {orderRef}</p>}
      <p className="t-body mt-3 text-ink-muted">
        Votre paiement est en cours de traitement. Vous recevrez une confirmation par e-mail, et notre
        équipe vous recontacte pour organiser la livraison.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button href="/nos-conteneurs">Continuer mes achats</Button>
        <Button href="/" variant="secondary">Accueil</Button>
      </div>
    </div>
  );
}
