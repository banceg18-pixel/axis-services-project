import { InfoPage } from "@/components/ui/InfoPage";

export default function ImprintPage() {
  return (
    <InfoPage
      title="Imprint"
      paragraphs={[
        "Foxbike GmbH",
        "Phone: 089 125 01 01 01",
        "For the full legal imprint (commercial register, VAT ID, managing directors), please contact us via the Contact page.",
      ]}
    />
  );
}
