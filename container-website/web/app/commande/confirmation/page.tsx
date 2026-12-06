import type { Metadata } from "next";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import OrderConfirmation from "@/components/OrderConfirmation";

export const metadata: Metadata = { title: "Commande confirmée — Simon Transit" };

export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <PageHeader title="Commande confirmée" />
      <section className="py-14 md:py-20">
        <Container>
          <OrderConfirmation orderRef={ref} />
        </Container>
      </section>
    </>
  );
}
