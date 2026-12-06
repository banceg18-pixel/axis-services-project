import Page from "@/components/Page";
import { pageMetadata } from "@/lib/pages";
import { Break404Mount } from "@/code-components/break-404/Break404";

export const metadata = pageMetadata("/404");
export default function NotFound() {
  return (
    <>
      <Page route="/404" />
      <Break404Mount />
    </>
  );
}
