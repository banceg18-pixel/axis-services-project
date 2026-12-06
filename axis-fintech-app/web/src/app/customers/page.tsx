import Page from "@/components/Page";
import { pageMetadata } from "@/lib/pages";

export const metadata = pageMetadata("/customers");
export default function Route() {
  return <Page route="/customers" />;
}
