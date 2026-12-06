import { InfoPage } from "@/components/ui/InfoPage";

export default function LeasingPage() {
  return (
    <InfoPage
      title="Bike Leasing"
      subtitle="Ride now, pay monthly."
      paragraphs={[
        "We offer bike leasing in mediation with our financing partner, TARGOBANK AG, Kasernenstr. 10, 40213 Dusseldorf.",
        "Displayed leasing rates are calculated by an integrated calculator for non-binding informational purposes only and do not constitute a binding offer. The actual rate depends on credit assessment and the terms of the leasing agreement.",
        "For bicycles with a reduced price, Foxbike charges a surcharge of max. 5% on the offer price for leasing. Discount codes cannot be applied to leasing.",
      ]}
    />
  );
}
