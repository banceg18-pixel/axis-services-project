import type { Metadata } from "next";
import { LegalDocument } from "@/components/sections/legal-document";
import { legalDocs } from "@/lib/data/legal";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment Pacrau collecte, utilise et protège vos informations.",
};

export default function PrivacyPolicyPage() {
  return <LegalDocument doc={legalDocs["privacy-policy"]} />;
}
