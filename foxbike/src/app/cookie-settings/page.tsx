import { InfoPage } from "@/components/ui/InfoPage";

export default function CookieSettingsPage() {
  return (
    <InfoPage
      title="Cookie settings"
      paragraphs={[
        "This site uses only the cookies required for core functionality, such as remembering items in your cart and wishlist in your browser's local storage.",
      ]}
    />
  );
}
