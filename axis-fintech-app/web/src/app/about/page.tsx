import Page from "@/components/Page";
import { pageMetadata } from "@/lib/pages";

export const metadata = pageMetadata("/about");
export default function Route() {
  return <Page route="/about" />;
}
