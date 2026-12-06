import { InfoPage } from "@/components/ui/InfoPage";

export default function PaymentOptionsPage() {
  return (
    <InfoPage
      title="Payment options"
      paragraphs={[
        "We accept Visa, Mastercard, PayPal, Amazon Pay, bank transfer, cash on delivery, payment in store, and financing/leasing through TARGOBANK.",
      ]}
    />
  );
}
