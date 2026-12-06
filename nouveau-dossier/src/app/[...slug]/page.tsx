import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import { notFound, permanentRedirect } from "next/navigation";
import type { Block } from "@/components/LegacyBlock";
import PageBlocks from "@/components/PageBlocks";
import SiteStyles from "@/components/SiteStyles";
import CatalogTemplate from "@/components/catalog/CatalogTemplate";
import MetalPrices from "@/components/MetalPrices";
import ComingSoonPage from "@/components/ComingSoonPage";
import AboutPage from "@/components/AboutPage";
import LegalPage from "@/components/LegalPage";
import WpLegalPage from "@/components/WpLegalPage";
import BuyLandingPage from "@/components/BuyLandingPage";
import { LEGAL_DOCUMENTS } from "@/content/legal";
import { findNavLabel } from "@/content/navigation";
import CategoryTemplate, { type CategorySearchParams } from "@/components/shop/CategoryTemplate";
import ProductTemplate from "@/components/shop/ProductTemplate";
import { metalForRoute } from "@/server/price-routes";
import {
  getCatalogItemByPath,
  getCategoryByPath,
  getListingPageByPath,
  getPageBlocks,
  getPageByRoute,
  getProductByPath,
  getProductBySlug,
  getWpLegalPage,
  pathFromSegments,
} from "@/server/data";

// This catch-all route serves WordPress legal pages (mentions légales, CGV,
// politique de confidentialité) which must reflect edits immediately.
export const dynamic = "force-dynamic";

/** The three legal routes, and the WordPress Page slug each maps to. */
const LEGAL_SLUGS: Record<string, string> = {
  "/mentions-legales/": "mentions-legales",
  "/politique-de-confidentialite/": "politique-de-confidentialite",
  "/conditions-de-vente/": "conditions-de-vente",
};

/**
 * Single entry point for every replicated route.
 *
 * The crawl produced ~27 000 pages. Emitting one page.tsx per route made
 * `next build` fail on Windows (EMFILE, plus MAX_PATH on the deepest auction
 * lots), so all of them now resolve here against data/pages.json and are
 * rendered on demand — shop routes through the React shop templates, every
 * other route through the extracted content blocks.
 */

interface RouteProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * PrestaShop zoom URLs the crawler walked as pages —
 * /boutique/112149-large_default/lingot-umicore-1-kilo-argent.jpg/. They carry
 * no content (their extracted block list is empty), so they resolve to the
 * product whose image they show, or 404.
 */
const IMAGE_ROUTE_RE = /^\/[^/]+\/\d+-[a-z_]+\/([^/]+)\.(jpe?g|png|webp|gif)\/$/i;

/** /boutique/achat-or/lingots/page-2/ — the crawler's paginated listing URLs. */
function paginationOf(routePath: string): { basePath: string; page: number } | null {
  const match = routePath.match(/^(.*\/)page-(\d+)\/$/);
  if (!match) return null;
  return { basePath: match[1], page: Number(match[2]) };
}

function firstParam(
  searchParams: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const routePath = pathFromSegments(slug);

  let product = getProductByPath(routePath);
  if (!product && slug?.length) {
    product = getProductBySlug(slug[slug.length - 1]);
  }
  if (product) {
    return {
      title: product.metaTitle ?? `${product.name} | ${BRAND_NAME}`,
      description: product.metaDescription ?? undefined,
      openGraph: product.coverImage ? { images: [product.coverImage] } : undefined,
    };
  }

  const category = getCategoryByPath(routePath);
  if (category?.title) {
    return {
      title: `${category.title} | ${BRAND_NAME}`,
      description: category.description ?? undefined,
    };
  }

  if (LEGAL_SLUGS[routePath]) {
    const wp = await getWpLegalPage(LEGAL_SLUGS[routePath]);
    if (wp) return { title: `${wp.title} | ${BRAND_NAME}` };
  }
  const legalDoc = LEGAL_DOCUMENTS.find((doc) => doc.route === routePath);
  if (legalDoc) return { title: `${legalDoc.title} | ${BRAND_NAME}` };

  const page = getPageByRoute(routePath);
  if (page) return { title: page.title };

  if (routePath === "/a-propos-de-nous/") return { title: `À propos de nous | ${BRAND_NAME}` };

  const fiche = getCatalogItemByPath(routePath);
  if (fiche) {
    return {
      title: fiche.title ?? `${fiche.name} | ${BRAND_NAME}`,
      description: fiche.shortDescription ?? fiche.description?.slice(0, 200) ?? undefined,
      openGraph: fiche.coverImage ? { images: [fiche.coverImage] } : undefined,
    };
  }

  return { title: BRAND_NAME };
}

export default async function ReplicatedPage({ params, searchParams }: RouteProps) {
  const { slug } = await params;
  const query = await searchParams;
  const routePath = pathFromSegments(slug);

  // Every branch below is wrapped in <SiteStyles>, which loads the source
  // site's own stylesheet for this route family and scopes it to its subtree.
  const styled = (node: React.ReactNode) => <SiteStyles route={routePath}>{node}</SiteStyles>;

  // 1. Shop product.
  const product = getProductByPath(routePath);
  if (product) return styled(<ProductTemplate product={product} />);

  // 2. The shop's search page: the whole catalogue, filtered by ?q=.
  if (routePath === "/boutique/zoeken/" || routePath === "/boutique/recherche/") {
    return styled(
      <CategoryTemplate
        categoryPath="/boutique/"
        searchParams={{
          page: firstParam(query, "page"),
          sort: firstParam(query, "sort"),
          metal: firstParam(query, "metal"),
          manufacturer: firstParam(query, "manufacturer"),
          q: firstParam(query, "q") ?? firstParam(query, "s"),
          inStock: firstParam(query, "inStock"),
          minPrice: firstParam(query, "minPrice"),
          maxPrice: firstParam(query, "maxPrice"),
        }}
      />
    );
  }

  // 3. Shop category, including its /page-N/ variants.
  const pagination = paginationOf(routePath);
  if (pagination && getCategoryByPath(pagination.basePath)) {
    return styled(
      <CategoryTemplate
        categoryPath={pagination.basePath}
        searchParams={{ ...(query as CategorySearchParams), page: String(pagination.page) }}
      />
    );
  }
  // The shop root always renders (an empty shop until products are added).
  if (getCategoryByPath(routePath) || routePath === "/boutique/") {
    return styled(
      <CategoryTemplate
        categoryPath={routePath}
        searchParams={{
          page: firstParam(query, "page"),
          sort: firstParam(query, "sort"),
          metal: firstParam(query, "metal"),
          manufacturer: firstParam(query, "manufacturer"),
          q: firstParam(query, "q"),
          inStock: firstParam(query, "inStock"),
          minPrice: firstParam(query, "minPrice"),
          maxPrice: firstParam(query, "maxPrice"),
        }}
      />
    );
  }

  // 4. A listing page the crawler saw but whose category has no product left —
  //    send it to its parent rather than 404-ing an indexed URL.
  if (pagination && getListingPageByPath(routePath)) {
    permanentRedirect(pagination.basePath);
  }

  // 5. Gallery zoom URL: hand the visitor the product it belongs to.
  const imageMatch = routePath.match(IMAGE_ROUTE_RE);
  if (imageMatch) {
    const target = getProductBySlug(imageMatch[1]);
    if (target) permanentRedirect(target.path);
    notFound();
  }

  // 6. Any other replicated page: render its extracted content blocks.
  const page = getPageByRoute(routePath);
  const blocks = page ? (getPageBlocks(page.slug) as Block[] | null) : null;
  if (blocks && blocks.length > 0) {
    return styled(<PageBlocks route={routePath} blocks={blocks} />);
  }

  // 7. The site crawl missed ~160 routes the standalone catalogue did reach
  //    (news archive, FAQ answers, buy guides, blog). Serve them from the
  //    imported fiche and its downloaded images rather than 404-ing.
  const fiche = getCatalogItemByPath(routePath);
  if (fiche) {
    const metal = metalForRoute(routePath);
    return styled(
      <>
        {metal ? <MetalPrices highlight={metal} /> : null}
        <CatalogTemplate item={fiche} showPrice={!metal} />
      </>
    );
  }

  // 8. Legal pages (mentions légales, confidentialité, conditions de vente) —
  //    the WordPress Page when configured (edited in wp-admin), otherwise the
  //    local placeholder draft.
  if (LEGAL_SLUGS[routePath]) {
    const wp = await getWpLegalPage(LEGAL_SLUGS[routePath]);
    if (wp && !wp.html.includes("[À compléter]") && !wp.html.includes("compléter") && wp.html.trim().length > 200) {
      return <WpLegalPage title={wp.title} html={wp.html} />;
    }
  }
  const legal = LEGAL_DOCUMENTS.find((doc) => doc.route === routePath);
  if (legal) return <LegalPage document={legal} />;

  // 9. Hand-written "À propos de nous" (no crawled block for this route).
  if (routePath === "/a-propos-de-nous/") return styled(<AboutPage />);

  if (routePath === "/acheter/") return styled(<BuyLandingPage />);

  // 10. A place the navigation promises but no page fills yet.
  const navLabel = findNavLabel(routePath);
  if (navLabel) return <ComingSoonPage title={navLabel} />;

  // 11. Fallback: if URL is under /vendre/, redirect to /vendre/
  if (routePath.startsWith("/vendre/")) {
    permanentRedirect("/vendre/");
  }

  // 12. Fallback: if URL ends with a known product slug, redirect to its canonical path.
  if (slug && slug.length > 0) {
    const candidate = getProductBySlug(slug[slug.length - 1]);
    if (candidate && candidate.path !== routePath) {
      permanentRedirect(candidate.path);
    }
  }

  notFound();
}
