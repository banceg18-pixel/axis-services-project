import Page from "@/components/Page";
import { listSlugs, pageMetadata } from "@/lib/pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return listSlugs("solutions").map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return pageMetadata("/solutions/" + (await params).slug);
}
export default async function Route({ params }: { params: Promise<{ slug: string }> }) {
  return <Page route={"/solutions/" + (await params).slug} />;
}
