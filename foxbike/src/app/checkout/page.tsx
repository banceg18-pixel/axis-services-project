"use client";

import Image from "next/image";
import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/lib/store-context";
import { formatEuro } from "@/lib/format";

export default function CheckoutPage() {
  const { cart, cartSubtotal } = useStore();
  const [placed, setPlaced] = useState(false);

  if (placed) {
    return (
      <>
        <PageHeader title="Order received" />
        <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-8">
          <p className="text-lg text-navy-800">
            Thank you for your order! This is a demo checkout, so no payment was processed.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Checkout" />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        {cart.length === 0 ? (
          <p className="text-sm text-navy-700/60">Your cart is empty.</p>
        ) : (
          <>
            <ul className="mb-8 divide-y divide-neutral-100">
              {cart.map((line) => (
                <li key={`${line.product.id}-${line.size}`} className="flex items-center gap-4 py-4">
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                    <Image src={line.product.image} alt={line.product.name} fill className="object-contain" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-navy-900">{line.product.name}</p>
                    <p className="text-xs text-navy-700/60">
                      Size {line.size} · Qty {line.qty}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-navy-900">
                    {formatEuro(line.product.price * line.qty)} €
                  </span>
                </li>
              ))}
            </ul>
            <div className="mb-8 flex items-center justify-between text-lg font-bold text-navy-900">
              <span>Total</span>
              <span>{formatEuro(cartSubtotal)} €</span>
            </div>
            <Button variant="green" className="w-full" onClick={() => setPlaced(true)}>
              Place order
            </Button>
          </>
        )}
      </div>
    </>
  );
}
