import { InfoPage } from "@/components/ui/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy policy"
      paragraphs={[
        "We take the protection of your personal data seriously and process it only in accordance with applicable data protection law (including the GDPR).",
        "Details on what data we collect, why, and how you can exercise your rights (access, correction, deletion) are available on request via our Contact page.",
      ]}
    />
  );
}
