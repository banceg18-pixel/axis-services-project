import type { Metadata } from "next";
import { LegalDocument } from "@/components/sections/legal-document";
import { legalDocs } from "@/lib/data/legal";

export const metadata: Metadata = {
  title: "Politique relative aux cookies",
  description: "Comment Pacrau utilise les cookies et technologies similaires.",
};

export default function CookiePolicyPage() {
  return <LegalDocument doc={legalDocs["cookie-policy"]} />;
}
