import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";
import { LEGAL } from "@/lib/legal";

const SLUG = "politique-de-retours-et-remboursements";
export const metadata: Metadata = {
  title: `${LEGAL[SLUG].title} — Simon Transit`,
  description: LEGAL[SLUG].intro,
};

export default function Page() {
  return <LegalPage doc={LEGAL[SLUG]} slug={SLUG} />;
}
