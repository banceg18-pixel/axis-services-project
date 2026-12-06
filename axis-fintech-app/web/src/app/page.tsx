import Page from "@/components/Page";
import { pageMetadata } from "@/lib/pages";
import { OrbitLanyardMount } from "@/code-components/orbit-lanyard/OrbitLanyard";

export const metadata = pageMetadata("/");
export default function Home() {
  return (
    <>
      <Page route="/" />
      <OrbitLanyardMount />
    </>
  );
}
