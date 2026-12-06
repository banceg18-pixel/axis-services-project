import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const generateMetadata = () => legalMetadata("cgv");

export default function Page() {
  return <LegalPage page="cgv" />;
}
