import type { Metadata } from "next";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import PaymentSimulation from "@/components/PaymentSimulation";

export const metadata: Metadata = { title: "Paiement — Simon Transit" };

export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <PageHeader title="Paiement" subtitle="Réglez votre commande par virement bancaire sécurisé." />
      <section className="py-14 md:py-20">
        <Container>
          <PaymentSimulation orderRef={ref ?? "ST-SIM"} />
        </Container>
      </section>
    </>
  );
}
