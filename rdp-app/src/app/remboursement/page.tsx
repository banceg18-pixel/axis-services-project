import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("refund");

export default function Page() {
  return <LegalPage page="refund" />;
}
