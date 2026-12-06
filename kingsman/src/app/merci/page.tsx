import type { Metadata } from "next";
import { PageFrame } from "@/components/layout/LegalPage";
import { OrderStatus } from "./OrderStatus";

export const metadata: Metadata = {
  title: "Merci pour votre commande",
  robots: { index: false, follow: false },
};

export default function ThankYou() {
  return (
    <PageFrame>
      <OrderStatus />
    </PageFrame>
  );
}
