import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Cart/checkout are per-visitor and carry no content worth indexing;
      // the API and the crawler's own catalogue index are not public pages.
      disallow: ["/api/", "/panier/", "/commande/", "/catalogue/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
