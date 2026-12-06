import Page from "@/components/Page";
import { pageMetadata } from "@/lib/pages";

export const metadata = pageMetadata("/solutions");
export default function Route() {
  return <Page route="/solutions" />;
}
