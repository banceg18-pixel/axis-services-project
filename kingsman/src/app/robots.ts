import type { MetadataRoute } from "next";
import { site } from "@/content/kingsman";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_NOINDEX === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    // thank-you page and payment API have nothing to rank; /reference is an internal tool
    rules: [{ userAgent: "*", allow: "/", disallow: ["/reference/", "/merci/", "/api/"] }],
    sitemap: `${site.meta.siteUrl}/sitemap.xml`,
  };
}
