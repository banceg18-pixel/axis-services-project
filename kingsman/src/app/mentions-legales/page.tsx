import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { legalPages } from "@/content/legal";

const page = legalPages.mentions;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: `/${page.slug}/` },
};

export default function Page() {
  return <LegalPage page={page} />;
}
