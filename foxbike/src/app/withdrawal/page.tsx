import { InfoPage } from "@/components/ui/InfoPage";

export default function WithdrawalPage() {
  return (
    <InfoPage
      title="Withdrawal"
      subtitle="Your right to withdraw from a purchase."
      paragraphs={[
        "You have the right to withdraw from your contract within the statutory period without giving any reason.",
        "To exercise your right of withdrawal, please contact us using the details on our Contact page, or use the withdrawal form sent with your order confirmation.",
      ]}
    />
  );
}
