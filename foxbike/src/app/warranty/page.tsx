import { InfoPage } from "@/components/ui/InfoPage";

export default function WarrantyPage() {
  return (
    <InfoPage
      title="Warranty Claim"
      subtitle="Manufacturer warranty and repairs."
      paragraphs={[
        "All bikes sold by Foxbike carry the manufacturer's warranty against material and workmanship defects.",
        "To file a warranty claim, please contact us with your order number, a description of the issue and photos where possible, via the Contact page or your nearest store.",
      ]}
    />
  );
}
