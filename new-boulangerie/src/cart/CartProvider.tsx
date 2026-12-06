"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { productBySlug } from "@/data/products";

export type CartLine = { slug: string; quantity: number };
type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (slug: string, quantity: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
};

const KEY = "lbp.cart"; // persisted in localStorage, like the original
const Ctx = createContext<Cart | null>(null);

function read(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((l) => productBySlug(l?.slug) && Number.isInteger(l.quantity) && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // hydrate from storage after mount (static export: no storage during prerender)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(read());
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add = useCallback((slug: string, quantity: number) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => l.slug === slug);
      if (i < 0) return [...ls, { slug, quantity }];
      return ls.map((l, j) => (j === i ? { ...l, quantity: l.quantity + quantity } : l));
    });
  }, []);
  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((ls) => (quantity < 1 ? ls.filter((l) => l.slug !== slug) : ls.map((l) => (l.slug === slug ? { ...l, quantity } : l))));
  }, []);
  const remove = useCallback((slug: string) => setLines((ls) => ls.filter((l) => l.slug !== slug)), []);

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((a, l) => a + l.quantity, 0);
    // integer cents to avoid float drift in the subtotal
    const cents = lines.reduce((a, l) => a + Math.round((productBySlug(l.slug)?.price ?? 0) * 100) * l.quantity, 0);
    return { lines, count, subtotal: cents / 100, open, setOpen, add, setQuantity, remove };
  }, [lines, open, add, setQuantity, remove]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export { formatPrice } from "@/lib/price";
