import Link from "next/link";
import Breadcrumbs, { type Crumb } from "./Breadcrumbs";
import ProductTile from "./ProductTile";
import SortSelect from "./SortSelect";
import PriceRangeFilter from "./PriceRangeFilter";
import { getCategories, getCategoryByPath } from "@/server/data";
import { facetsFor, isSortKey, queryProducts, SORT_LABELS, type SortKey } from "@/server/query";
import { formatNumber } from "@/lib/format";

const PER_PAGE = 24;

export interface CategorySearchParams {
  page?: string;
  sort?: string;
  /** Comma-separated: several metals / producers can be ticked at once. */
  metal?: string;
  manufacturer?: string;
  q?: string;
  inStock?: string;
  minPrice?: string;
  maxPrice?: string;
}

type Params = Record<string, string | number | undefined>;

function buildHref(basePath: string, params: Params): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === null) continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** The list with `value` added, or removed if it was already there. */
function toggled(list: string[], value: string): string | undefined {
  const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  return next.length ? next.join(",") : undefined;
}

function listOf(value: string | undefined): string[] {
  return value ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];
}

function priceOf(value: string | undefined): number | undefined {
  const n = Number(value);
  return value && Number.isFinite(n) && n >= 0 ? n : undefined;
}

/** An active filter badge: a visible × and, for screen readers, its state. */
function ChipState({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <>
      <span className="shop-chip__remove" aria-hidden="true">×</span>
      <span className="shop-sr-only"> (sélectionné, cliquer pour retirer)</span>
    </>
  );
}

/** The current filters as hidden fields, for the GET forms (search, sort, price). */
function HiddenFields({ params, except }: { params: Params; except: string[] }) {
  return (
    <>
      {Object.entries(params)
        .filter(([key, value]) => !except.includes(key) && value !== undefined && value !== "")
        .map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={String(value)} />
        ))}
    </>
  );
}

/**
 * Server-rendered category listing. Filtering, sorting and pagination all run
 * through the same query layer the REST API uses, so /boutique/... and
 * /api/products can never disagree. Every filter is a plain link or GET form:
 * the page works (and can be shared) without JavaScript.
 */
export default function CategoryTemplate({
  categoryPath,
  searchParams,
}: {
  categoryPath: string;
  searchParams: CategorySearchParams;
}) {
  const category = getCategoryByPath(categoryPath);
  const basePath = category?.path ?? categoryPath;

  const sort: SortKey = searchParams.sort && isSortKey(searchParams.sort)
    ? searchParams.sort
    : "relevance";
  const page = Number(searchParams.page ?? 1) || 1;
  const inStock = searchParams.inStock === "1";
  const metals = listOf(searchParams.metal);
  const manufacturers = listOf(searchParams.manufacturer);
  const minPrice = priceOf(searchParams.minPrice);
  const maxPrice = priceOf(searchParams.maxPrice);

  const result = queryProducts({
    category: basePath,
    recursive: true,
    search: searchParams.q ?? null,
    metal: metals,
    manufacturer: manufacturers,
    minPrice: minPrice ?? null,
    maxPrice: maxPrice ?? null,
    inStock,
    sort,
    page,
    limit: PER_PAGE,
  });

  const facets = facetsFor(basePath);
  const children = getCategories().filter(
    (c) => (category?.childPaths ?? []).includes(c.path) && c.productCount > 0
  );

  const crumbs: Crumb[] = [{ label: "Boutique", href: "/boutique/" }];
  const segments = basePath.split("/").filter(Boolean).slice(1);
  let walked = "/boutique/";
  for (const segment of segments) {
    walked += `${segment}/`;
    const node = getCategoryByPath(walked);
    crumbs.push({ label: node?.title ?? segment, href: walked });
  }

  // Everything that defines the current listing, except the page number.
  const current: Params = {
    sort: sort === "relevance" ? undefined : sort,
    q: searchParams.q || undefined,
    metal: metals.length ? metals.join(",") : undefined,
    manufacturer: manufacturers.length ? manufacturers.join(",") : undefined,
    minPrice,
    maxPrice,
    inStock: inStock ? "1" : undefined,
  };
  const hrefWith = (changes: Params) => buildHref(basePath, { ...current, ...changes });
  const activeFilters =
    metals.length +
    manufacturers.length +
    (minPrice !== undefined || maxPrice !== undefined ? 1 : 0) +
    (inStock ? 1 : 0);
  const hasFilters = activeFilters > 0;
  const total = result.pagination.total;

  return (
    <div className="shop">
      <div className="shop__container">
        <Breadcrumbs items={crumbs} />

        <header className="shop-header shop-header--category">
          <div className="shop-header__text">
            <h1>{category?.title ?? "Boutique"}</h1>
            {category?.description ? <p>{category.description}</p> : null}
          </div>
          <span className="shop-header__count">
            {formatNumber(total)} produit{total > 1 ? "s" : ""}
          </span>
        </header>

        <div className="shop-layout">
          <aside className="shop-filters" aria-label="Filtres">
            {/* Phones: the panel folds behind its title (a CSS-only toggle, so
                it works without JavaScript); desktop: always open. */}
            <input type="checkbox" id="shop-filters-toggle" className="shop-filters__toggle" />
            <div className="shop-filters__head">
              <h2>
                <label htmlFor="shop-filters-toggle">
                  Filtre
                  {activeFilters > 0 ? <span className="shop-filters__badge">{activeFilters}</span> : null}
                  <span className="shop-filters__chevron" aria-hidden="true" />
                </label>
              </h2>
              {hasFilters ? (
                <Link className="shop-filters__clear" href={buildHref(basePath, { sort: current.sort, q: current.q })}>
                  Tout effacer
                </Link>
              ) : null}
            </div>

            <div className="shop-filters__panel">
              {children.length > 0 ? (
                <section>
                  <h3>Catégories</h3>
                  <div className="shop-chips">
                    {children.map((child) => (
                      <Link key={child.path} className="shop-chip" href={child.path}>
                        {child.title ?? child.slug}
                        <span className="shop-chip__count">{child.productCount}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              ) : null}

              {facets.metals.length > 1 ? (
                <section>
                  <h3>Métal</h3>
                  <div className="shop-chips">
                    {facets.metals.map((facet) => {
                      const active = metals.includes(facet.value);
                      return (
                        <Link
                          key={facet.value}
                          className="shop-chip"
                          data-active={active}
                          href={hrefWith({ metal: toggled(metals, facet.value) })}
                        >
                          {facet.value}
                          <span className="shop-chip__count">{facet.count}</span>
                          <ChipState active={active} />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {facets.manufacturers.length > 1 ? (
                <section>
                  <h3>Producteur</h3>
                  <div className="shop-chips">
                    {facets.manufacturers.map((facet) => {
                      const active = manufacturers.includes(facet.value);
                      return (
                        <Link
                          key={facet.value}
                          className="shop-chip"
                          data-active={active}
                          href={hrefWith({ manufacturer: toggled(manufacturers, facet.value) })}
                        >
                          {facet.value}
                          <span className="shop-chip__count">{facet.count}</span>
                          <ChipState active={active} />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              <section>
                <h3>Prix</h3>
                {facets.priceRange.max > facets.priceRange.min ? (
                  <PriceRangeFilter
                    // A new listing (another category) starts from its own range.
                    key={basePath}
                    action={basePath}
                    min={facets.priceRange.min}
                    max={facets.priceRange.max}
                    selectedMin={minPrice}
                    selectedMax={maxPrice}
                  >
                    <HiddenFields params={current} except={["minPrice", "maxPrice"]} />
                  </PriceRangeFilter>
                ) : null}
              </section>

              <section>
                <h3>Disponibilité</h3>
                <div className="shop-chips">
                  <Link
                    className="shop-chip"
                    data-active={inStock}
                    href={hrefWith({ inStock: inStock ? undefined : "1" })}
                  >
                    En stock
                    <ChipState active={inStock} />
                  </Link>
                </div>
              </section>
            </div>
          </aside>

          <div className="shop-results">
            <div className="shop-toolbar">
              <form className="shop-search" action={basePath} method="get" role="search">
                <HiddenFields params={current} except={["q"]} />
                <input
                  type="search"
                  name="q"
                  defaultValue={searchParams.q ?? ""}
                  placeholder="Rechercher un produit dans cette catégorie"
                  aria-label="Rechercher dans cette catégorie"
                />
                <button type="submit" aria-label="Rechercher">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </form>

              <form className="shop-sort" action={basePath} method="get">
                <HiddenFields params={current} except={["sort"]} />
                <label htmlFor="sort">Trier par</label>
                <SortSelect value={sort} options={SORT_LABELS} />
                <noscript>
                  <button type="submit">Appliquer</button>
                </noscript>
              </form>
            </div>

            {result.items.length === 0 ? (
              <p className="shop-empty">Aucun produit ne correspond à ces critères.</p>
            ) : (
              <ul className="product-grid">
                {result.items.map((product) => (
                  <ProductTile key={product.path} product={product} />
                ))}
              </ul>
            )}

            {result.pagination.pages > 1 ? (
              <ul className="shop-pagination">
                {result.pagination.hasPrevious ? (
                  <li>
                    <Link href={hrefWith({ page: result.pagination.page - 1 })} rel="prev">
                      Précédent
                    </Link>
                  </li>
                ) : null}
                {Array.from({ length: result.pagination.pages }, (_, i) => i + 1)
                  .filter(
                    (n) =>
                      n === 1 ||
                      n === result.pagination.pages ||
                      Math.abs(n - result.pagination.page) <= 2
                  )
                  .map((n, index, list) => (
                    <li key={n}>
                      {index > 0 && n - list[index - 1] > 1 ? <span>…</span> : null}
                      {n === result.pagination.page ? (
                        <span aria-current="page">{n}</span>
                      ) : (
                        <Link href={hrefWith({ page: n })}>{n}</Link>
                      )}
                    </li>
                  ))}
                {result.pagination.hasNext ? (
                  <li>
                    <Link href={hrefWith({ page: result.pagination.page + 1 })} rel="next">
                      Suivant
                    </Link>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
