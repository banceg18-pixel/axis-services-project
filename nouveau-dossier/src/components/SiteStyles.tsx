/**
 * Loads the stylesheet of the source site a route belongs to.
 *
 * The replica mirrors four sites: the WordPress front (maisonjoubert.com, whose
 * theme is bundled as src/styles/theme.css), the PrestaShop shop, the
 * pre-owned marketplace and the auction platform. The page crawl kept only
 * each page's <body> sections and dropped the <link> elements, so the last
 * three families — about 22 500 routes — rendered with no stylesheet at all.
 *
 * scripts/fetch-site-styles.mjs downloads those stylesheets with their fonts
 * and icons, and rewrites every selector to sit under the wrapper below, so a
 * foreign `body` or `.container` rule can never restyle the shared header and
 * footer the replica wraps each page in.
 */
export interface SiteBundle {
  prefix: string;
  href: string;
  wrapper: string;
}

export const SITE_BUNDLES: SiteBundle[] = [
  { prefix: "/boutique/", href: "/styles/shop.css", wrapper: "site-shop" },
  { prefix: "/occasion/", href: "/styles/preowned.css", wrapper: "site-preowned" },
  { prefix: "/encheres/", href: "/styles/auction.css", wrapper: "site-auction" },
];

export function bundleForRoute(route: string): SiteBundle | null {
  return SITE_BUNDLES.find((bundle) => route.startsWith(bundle.prefix)) ?? null;
}

export default function SiteStyles({
  route,
  bundle: forced,
  children,
}: {
  route?: string;
  /** Force a bundle for routes outside the crawled families (/panier/, /commande/). */
  bundle?: string;
  children: React.ReactNode;
}) {
  const bundle = forced
    ? (SITE_BUNDLES.find((b) => b.wrapper === forced) ?? null)
    : bundleForRoute(route ?? "");

  if (!bundle) return <>{children}</>;

  return (
    <div className={bundle.wrapper}>
      {/* React hoists this into <head>; `precedence` keeps it after the theme. */}
      <link rel="stylesheet" href={bundle.href} precedence="site" />
      {children}
    </div>
  );
}
