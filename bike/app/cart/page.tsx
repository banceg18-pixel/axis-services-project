import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the cycles in your FoxBike cart.",
};

export default function CartPage() {
  return (
    <>
      <PageHero eyebrow="Cart" title="Your Cart" subtitle="Review your selection and head to checkout." />
      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px">
          <CartView />
        </div>
      </section>
    </>
  );
}
