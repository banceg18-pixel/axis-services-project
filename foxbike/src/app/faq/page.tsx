import { PageHeader } from "@/components/ui/PageHeader";
import { Accordion } from "@/components/ui/Accordion";

const faqItems = [
  {
    question: "How long does delivery take?",
    answer:
      "Most in-stock bikes ship within 3-5 business days. Delivery times to other countries are listed on our Shipping information page.",
  },
  {
    question: "Do you offer bike leasing?",
    answer:
      "Yes, we offer bike leasing through our financing partner. See the Leasing page for details and current conditions.",
  },
  {
    question: "Can I return a bike?",
    answer:
      "You can withdraw from your purchase within the statutory period. See our Withdrawal form for the process.",
  },
  {
    question: "Do you assemble the bike before shipping?",
    answer:
      "Yes, every bike is professionally assembled and safety-checked before it leaves our workshop.",
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader title="FAQ" subtitle="Frequently asked questions." />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <Accordion items={faqItems} />
      </div>
    </>
  );
}
