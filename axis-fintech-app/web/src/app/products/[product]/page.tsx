import Page from "@/components/Page";
import { listSlugs, pageMetadata } from "@/lib/pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return listSlugs("products").map((product) => ({ product }));
}
export async function generateMetadata({ params }: { params: Promise<{ product: string }> }) {
  return pageMetadata("/products/" + (await params).product);
}
export default async function Route({ params }: { params: Promise<{ product: string }> }) {
  return <Page route={"/products/" + (await params).product} />;
}
