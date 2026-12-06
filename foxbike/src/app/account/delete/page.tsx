import { InfoPage } from "@/components/ui/InfoPage";

export default function DeleteAccountPage() {
  return (
    <InfoPage
      title="Delete account"
      subtitle="Request permanent deletion of your account."
      paragraphs={[
        "To request deletion of your account and associated personal data, please contact us via the Contact page. We will confirm the deletion once it has been processed, in accordance with our Privacy policy.",
      ]}
    />
  );
}
