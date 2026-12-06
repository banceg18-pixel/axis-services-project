import type { Metadata } from "next";
import { LegalDocument } from "@/components/sections/legal-document";
import { legalDocs } from "@/lib/data/legal";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Les conditions qui régissent votre utilisation de Pacrau.",
};

export default function TermsOfServicePage() {
  return <LegalDocument doc={legalDocs["terms-of-service"]} />;
}
