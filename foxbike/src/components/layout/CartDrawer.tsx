"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { Button } from "@/components/ui/Button";
import { formatEuro } from "@/lib/format";

export function CartDrawer() {
  const { isCartOpen, closeCart, cart, removeFromCart, updateQty, cartSubtotal } = useStore();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
            className="fixed inset-y-0 right-0 z-50 flex w-[90vw] max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
                <ShoppingBag className="h-5 w-5" /> Your cart ({cart.length})
              </h2>
              <button type="button" onClick={closeCart} aria-label="Close cart">
                <X className="h-6 w-6 text-navy-900" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <p className="mt-10 text-center text-sm text-navy-700/60">
                  Your cart is empty.
                </p>
              ) : (
                <ul className="space-y-4">
                  {cart.map((line) => (
                    <li key={`${line.product.id}-${line.size}`} className="flex gap-3 border-b border-neutral-100 pb-4">
                      <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                        <Image
                          src={line.product.image}
                          alt={line.product.name}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div className="flex flex-1 flex-col">
                        <p className="text-sm font-semibold text-navy-900">{line.product.name}</p>
                        <p className="text-xs text-navy-700/60">
                          {line.product.color} · Size {line.size}
                        </p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-2 py-1">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQty(line.product.id, line.size, line.qty - 1)}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-4 text-center text-xs">{line.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQty(line.product.id, line.size, line.qty + 1)}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-navy-900">
                            {formatEuro(line.product.price * line.qty)} €
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeFromCart(line.product.id, line.size)}
                        className="self-start text-navy-700/40 hover:text-brand-red"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 px-5 py-4">
                <div className="mb-3 flex items-center justify-between text-base font-bold text-navy-900">
                  <span>Subtotal</span>
                  <span>{formatEuro(cartSubtotal)} €</span>
                </div>
                <Button variant="green" href="/checkout" className="w-full" onClick={closeCart}>
                  Checkout
                </Button>
              </div>
            )}

            <Link
              href="/"
              onClick={closeCart}
              className="block border-t border-neutral-200 px-5 py-3 text-center text-xs text-navy-700/60 hover:text-navy-900"
            >
              Continue shopping
            </Link>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
