import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your details and continue to payment.",
};

export default function CheckoutPage() {
  return (
    <>
      <PageHero eyebrow="Checkout" title="Shipping & Payment" subtitle="Enter your details, then continue to the secure payment step." />
      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px">
          <CheckoutForm />
        </div>
      </section>
    </>
  );
}
