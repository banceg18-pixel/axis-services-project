import { permanentRedirect, redirect } from "next/navigation";
import { getProductBySlug, getProducts, getCatalogItemBySlug } from "@/server/data";

export const dynamic = "force-dynamic";

/**
 * Redirect /produit/{slug} → the product's canonical path on the site.
 *
 * This route ensures that WordPress admin "View" links or any direct product
 * link always redirects to the actual product page on the frontend.
 * If the exact product is not found, it seamlessly falls back to searching
 * the store catalogue rather than returning an error or 404.
 */
export default async function ProductRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const clean = decodeURIComponent(slug || "").trim().toLowerCase().replace(/\/+$/, "");

  // 1. Direct match by slug
  let product = getProductBySlug(clean);

  // 2. Fallback: match by partial slug or end of path
  if (!product) {
    product =
      getProducts().find(
        (p) =>
          p.slug.toLowerCase() === clean ||
          p.path.toLowerCase().endsWith(`/${clean}/`) ||
          p.path.toLowerCase().includes(`/${clean}`)
      ) ?? null;
  }

  if (product?.path) {
    permanentRedirect(product.path);
  }

  // 3. Fallback: imported catalog item
  const fiche = getCatalogItemBySlug(clean);
  if (fiche?.path) {
    permanentRedirect(fiche.path);
  }

  // 4. Fallback: redirect to store search so the visitor is never blocked
  const query = clean.replace(/[-_]+/g, " ").trim();
  redirect(`/boutique/recherche/?q=${encodeURIComponent(query)}`);
}
