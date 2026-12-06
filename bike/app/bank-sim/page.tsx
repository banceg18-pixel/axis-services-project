import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLiveBridge, beneficiary } from "@/lib/bridge.server";
import { verifyToken } from "@/lib/token.server";
import type { Order } from "@/lib/orders";
import { BankSimulator } from "@/components/checkout/BankSimulator";

export const metadata: Metadata = {
  title: "Bank validation (sandbox)",
  robots: { index: false },
};

export default async function BankSimPage({
  searchParams,
}: {
  searchParams: Promise<{ o?: string }>;
}) {
  if (isLiveBridge()) notFound(); // live bank page is Bridge-hosted

  const { o } = await searchParams;
  const order = verifyToken<Order>(o ?? null);

  return (
    <BankSimulator
      orderToken={o ?? ""}
      found={Boolean(order)}
      amount={order?.total ?? 0}
      reference={order?.id ?? ""}
      payerName={order?.customer.name ?? ""}
      beneficiaryName={beneficiary.name}
      beneficiaryIban={beneficiary.iban}
    />
  );
}
