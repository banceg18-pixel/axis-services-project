"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";
import { ButtonLink } from "@/components/ui/Button";
import { formatCurrency, formatEUR } from "@/lib/money";
import type { Order } from "@/lib/orders";

const ease = [0.44, 0, 0.56, 1] as const;
type Phase = "verifying" | "paid" | "failed" | "pending" | "notfound";

export function PaymentReturn({
  resolved = null,
  orderId = null,
}: {
  resolved?: Order | null;
  orderId?: string | null;
}) {
  const { clear, ready: cartReady } = useCart();
  const [order, setOrder] = useState<Order | null>(resolved);
  const [phase, setPhase] = useState<Phase>("verifying");
  const [showModal, setShowModal] = useState(false);
  const cleared = useRef(false);

  // Stateless path: a server-verified result token is already resolved.
  useEffect(() => {
    if (!resolved) return;
    setOrder(resolved);
    if (resolved.status === "paid") {
      setPhase("paid");
      setShowModal(true);
    } else if (resolved.status === "failed" || resolved.status === "cancelled") {
      setPhase("failed");
    } else {
      setPhase("pending");
    }
  }, [resolved]);

  // Clear the cart only once the provider has hydrated (avoids a race where
  // hydration reloads the item right after an early clear).
  useEffect(() => {
    if (phase === "paid" && cartReady && !cleared.current) {
      cleared.current = true;
      clear();
    }
  }, [phase, cartReady, clear]);

  // Live/DB path: poll the server order status (webhook-driven).
  useEffect(() => {
    if (resolved || !orderId) {
      if (!resolved && !orderId) setPhase("notfound");
      return;
    }
    let active = true;
    let tries = 0;

    const poll = async () => {
      tries += 1;
      try {
        const res = await fetch(`/api/orders/${orderId}/status`, { cache: "no-store" });
        if (res.status === 404) {
          if (active) setPhase("notfound");
          return;
        }
        const data = await res.json();
        const o = data.order as Order;
        if (!active) return;
        setOrder(o);
        if (o.status === "paid") {
          setPhase("paid");
          setShowModal(true);
          return;
        }
        if (o.status === "failed" || o.status === "cancelled") {
          setPhase("failed");
          return;
        }
        if (tries < 20) setTimeout(poll, 1200);
        else setPhase("pending");
      } catch {
        if (active && tries < 20) setTimeout(poll, 1500);
        else if (active) setPhase("pending");
      }
    };
    poll();
    return () => {
      active = false;
    };
  }, [resolved, orderId, clear]);

  if (phase === "verifying") {
    return (
      <div className="rounded-card bg-white p-10 text-center shadow-sm" data-testid="payment-verifying">
        <Spinner />
        <h2 className="mt-4 text-xl font-medium text-ink">Verifying your payment…</h2>
        <p className="mt-2 text-sm text-muted">Waiting for your bank&rsquo;s confirmation. This is usually instant.</p>
      </div>
    );
  }

  if (phase === "notfound") {
    return (
      <Notice testid="payment-notfound" title="Order not found" body="We couldn't find this order. Your cart is still available.">
        <ButtonLink href="/product" variant="accent" arrow>Browse cycles</ButtonLink>
      </Notice>
    );
  }

  if (phase === "failed") {
    return (
      <Notice testid="payment-failed" title="Payment not completed" body="The bank transfer was declined or cancelled. No money has left your account.">
        <ButtonLink href="/cart" variant="accent">Back to cart</ButtonLink>
      </Notice>
    );
  }

  if (phase === "pending") {
    return (
      <Notice testid="payment-pending" title="Payment is being confirmed" body="Your bank is still processing the transfer. We'll email you as soon as it's confirmed.">
        <ButtonLink href="/product" variant="light">Continue shopping</ButtonLink>
      </Notice>
    );
  }

  // paid
  return (
    <>
      <div className="mx-auto max-w-2xl rounded-card bg-white p-6 shadow-sm sm:p-8" data-testid="order-details">
        <div className="flex items-center gap-3">
          <SuccessCheck small />
          <div>
            <h1 className="text-xl font-medium text-ink">Order confirmed</h1>
            <p className="text-sm text-muted">Order <span className="font-medium text-ink" data-testid="order-id">{order?.id}</span></p>
          </div>
        </div>

        <ul className="mt-6 divide-y divide-ink/10">
          {order?.items.map((i) => (
            <li key={i.slug} className="flex items-center gap-3 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-paper">
                <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium text-ink">{i.name}</p>
                <p className="text-muted">Qty {i.qty} · {formatCurrency(i.unitPrice)}</p>
              </div>
              <span className="text-sm font-medium text-ink">{formatCurrency(i.unitPrice * i.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-medium text-ink">{order ? formatCurrency(order.subtotal) : ""}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="font-medium text-ink">{order?.shipping === 0 ? "Free" : order ? formatCurrency(order.shipping) : ""}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-base"><dt className="font-medium text-ink">Total paid (SEPA)</dt><dd className="font-heading font-semibold text-ink" data-testid="order-total">{order ? formatEUR(order.total) : ""}</dd></div>
        </dl>

        <div className="mt-6 rounded-xl bg-paper p-4 text-sm">
          <p className="font-medium text-ink">Paid by bank transfer (Bridge)</p>
          {order && <p className="mt-1 text-muted">Shipping to {order.customer.name}, {order.customer.address}, {order.customer.city} {order.customer.zip}, {order.customer.country}</p>}
          {order && <p className="mt-2 text-muted">A confirmation was sent to {order.customer.email} <span className="text-muted-light">(demo)</span>.</p>}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/product" variant="accent" arrow>Continue shopping</ButtonLink>
          <ButtonLink href="/" variant="light">Back to home</ButtonLink>
        </div>
      </div>

      <AnimatePresence>
        {showModal && order && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)} data-testid="success-modal"
          >
            <motion.div
              className="w-full max-w-sm rounded-card bg-white p-8 text-center shadow-xl"
              initial={{ opacity: 0, scale: 0.9, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.3, ease }} onClick={(e) => e.stopPropagation()}
              role="dialog" aria-modal="true" aria-labelledby="success-title"
            >
              <SuccessCheck />
              <h2 id="success-title" className="mt-4 text-2xl font-medium text-ink">Payment successful!</h2>
              <p className="mt-2 text-sm text-muted">Your bank transfer was confirmed. Order <span className="font-medium text-ink">{order.id}</span> is paid.</p>
              <p className="mt-1 font-heading text-lg font-semibold text-ink">{formatEUR(order.total)}</p>
              <button type="button" onClick={() => setShowModal(false)} className="btn-accent mt-6 w-full" data-testid="success-close">View order</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Notice({ testid, title, body, children }: { testid: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card bg-white p-10 text-center shadow-sm" data-testid={testid}>
      <h2 className="text-xl font-medium text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{body}</p>
      <div className="mt-6 flex justify-center">{children}</div>
    </div>
  );
}
function SuccessCheck({ small = false }: { small?: boolean }) {
  const size = small ? "h-10 w-10" : "mx-auto h-16 w-16";
  return (
    <motion.div className={`${size} flex items-center justify-center rounded-full bg-green-100 text-green-600`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 18 }}>
      <svg viewBox="0 0 24 24" className={small ? "h-5 w-5" : "h-8 w-8"} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
    </motion.div>
  );
}
function Spinner() {
  return (
    <svg className="mx-auto h-10 w-10 animate-spin text-accent" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V1C5.9 1 1 5.9 1 12h3z" />
    </svg>
  );
}
