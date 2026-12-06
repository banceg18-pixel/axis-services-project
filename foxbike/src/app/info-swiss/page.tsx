import { InfoPage } from "@/components/ui/InfoPage";

export default function InfoSwissPage() {
  return (
    <InfoPage
      title="Information for Swiss customers"
      paragraphs={[
        "Orders shipped to Switzerland may be subject to import duties and customs clearance fees payable on delivery, which are not included in our prices.",
        "Please contact us before ordering if you have questions about delivery times or costs to Switzerland.",
      ]}
    />
  );
}
