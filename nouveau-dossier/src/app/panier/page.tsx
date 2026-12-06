import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import CartView from "@/components/shop/CartView";
import { pickupAvailable } from "@/server/payments";

export const metadata: Metadata = {
  title: `Votre panier | ${BRAND_NAME}`,
  robots: { index: false },
};

export const dynamic = "force-dynamic";

// Styled by src/styles/shop.css alone: the source shop's 1.2 MB stylesheet
// (SiteStyles) is only needed by the crawled /boutique/ pages.
export default function PanierPage() {
  return (
    <div className="shop">
      <CartView pickup={pickupAvailable()} />
    </div>
  );
}
