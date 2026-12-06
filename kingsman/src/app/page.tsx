import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { site } from "@/content/kingsman";
import { homeStructuredData } from "@/content/seo";

export const metadata: Metadata = {
  title: { absolute: site.meta.title },
  description: site.meta.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    locale: "fr_FR",
    siteName: site.brand.name,
    title: site.meta.title,
    description: site.meta.description,
    images: [{ url: site.meta.ogImage, width: 1080, height: 566, alt: "Coffret et bonbon Kingsman sur satin noir" }],
  },
  twitter: { card: "summary_large_image", title: site.meta.title, description: site.meta.description, images: [site.meta.ogImage] },
};

const jsonLd = homeStructuredData();

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteShell content={site} theme="kingsman" />
    </>
  );
}
