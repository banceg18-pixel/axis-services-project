import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { env } from "@/lib/env";

// Private areas are not indexed (they are also behind a login). Outside
// production (the staging demo), nothing is indexed.
export default function robots(): MetadataRoute.Robots {
  if (env().APP_ENV !== "production") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/espace", "/commande/", "/paiement-simule", "/api/", "/connexion/2fa"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
