import { InfoPage } from "@/components/ui/InfoPage";

export default function CancellationPage() {
  return (
    <InfoPage
      title="Cancellation policy"
      paragraphs={[
        "You may cancel your order free of charge before it has been shipped. Once a bike has been dispatched, our standard withdrawal terms apply - see the Withdrawal page for details.",
      ]}
    />
  );
}
