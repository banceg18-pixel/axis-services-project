import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("aup");

export default function Page() {
  return <LegalPage page="aup" />;
}
