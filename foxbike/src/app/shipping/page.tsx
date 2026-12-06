import { InfoPage } from "@/components/ui/InfoPage";

export default function ShippingPage() {
  return (
    <InfoPage
      title="Shipping information"
      subtitle="Delivery times and costs."
      paragraphs={[
        "All prices include VAT but do not include delivery costs. Most in-stock bikes are professionally assembled and shipped within 3-5 business days.",
        "Deliveries within Germany are covered by our standard shipping rate. Delivery times to other countries vary - please contact us for a shipping quote to your address.",
        "Every bike leaves our workshop safety-checked and ready to ride, packed in protective bike-specific cartons.",
      ]}
    />
  );
}
