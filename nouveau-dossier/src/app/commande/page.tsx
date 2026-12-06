import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import CheckoutForm from "@/components/shop/CheckoutForm";
import CheckoutSteps from "@/components/shop/CheckoutSteps";
import { getLocations } from "@/server/locations";
import { availablePaymentMethods } from "@/server/payments";

export const metadata: Metadata = {
  title: `Commande | ${BRAND_NAME}`,
  robots: { index: false },
};

export const dynamic = "force-dynamic";

// Styled by src/styles/shop.css alone (see app/panier/page.tsx).
export default async function CommandePage() {
  // Only the branches that actually welcome customers can host a pickup.
  const locations = getLocations()
    .filter((location) => !location.disabled)
    .sort((a, b) => a.title.localeCompare(b.title, "fr"));
  const [shipping, pickup] = await Promise.all([
    availablePaymentMethods("shipping"),
    availablePaymentMethods("pickup"),
  ]);

  return (
    <div className="shop">
      <div className="shop__container checkout-page">
        <CheckoutSteps current={2} />
        <h1 className="checkout-title">Finaliser votre commande</h1>
        <CheckoutForm locations={locations} paymentOptions={{ shipping, pickup }} />
      </div>
    </div>
  );
}
