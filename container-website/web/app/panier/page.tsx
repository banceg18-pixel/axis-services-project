import type { Metadata } from "next";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Panier — Simon Transit" };

export default function Page() {
  return (
    <>
      <PageHeader title="Panier" subtitle="Vos conteneurs sélectionnés, prêts pour la commande." />
      <section className="py-14 md:py-20">
        <Container>
          <CartView />
        </Container>
      </section>
    </>
  );
}
