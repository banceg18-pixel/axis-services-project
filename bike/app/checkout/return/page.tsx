import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { PaymentReturn } from "@/components/checkout/PaymentReturn";
import { verifyToken } from "@/lib/token.server";
import type { Order } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
};

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ r?: string; order?: string }>;
}) {
  const { r, order } = await searchParams;
  // Stateless path: a server-signed result token is the source of truth.
  const resolved = r ? verifyToken<Order>(r) : null;

  return (
    <>
      <PageHero eyebrow="Payment" title="Payment status" subtitle="Confirming your bank transfer with FoxBike." />
      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px">
          <PaymentReturn resolved={resolved} orderId={!resolved ? (order ?? null) : null} />
        </div>
      </section>
    </>
  );
}
