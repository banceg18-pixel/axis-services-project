"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { OfferId } from "@/content/offers";
import { CheckoutDialog } from "./CheckoutDialog";
import { PromoPopup } from "./PromoPopup";

const PROMO_KEY = "kingsman-promo";

type Ctx = {
  /** opens the order window for an offer */
  open: (offer: OfferId) => void;
  /** the visitor accepted the 5 % pop-up offer (kept for the visit) */
  promo: boolean;
  claimPromo: () => void;
  /** an order window is open (the pop-up waits) */
  busy: boolean;
};

const CheckoutContext = createContext<Ctx | null>(null);

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout outside CheckoutProvider");
  return ctx;
}

/** Order state for the one-page shop: selected offer, promo, dialogs. */
export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const [offer, setOffer] = useState<OfferId | null>(null);
  const [promo, setPromo] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      setPromo(window.sessionStorage.getItem(PROMO_KEY) === "1");
    } catch {
      /* storage unavailable: the promo simply lasts until reload */
    }
  }, []);

  const open = useCallback((id: OfferId) => {
    opener.current = document.activeElement as HTMLElement | null;
    setOffer(id);
  }, []);

  const close = useCallback(() => {
    setOffer(null);
    requestAnimationFrame(() => opener.current?.focus?.({ preventScroll: true }));
  }, []);

  const claimPromo = useCallback(() => {
    setPromo(true);
    try {
      window.sessionStorage.setItem(PROMO_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ open, promo, claimPromo, busy: offer !== null }), [open, promo, claimPromo, offer]);

  return (
    <CheckoutContext.Provider value={value}>
      {children}
      <PromoPopup />
      {offer ? <CheckoutDialog key={offer} offerId={offer} promo={promo} onClose={close} /> : null}
    </CheckoutContext.Provider>
  );
}
