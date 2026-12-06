import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import Link from "next/link";
import { getCatalogItems } from "@/server/data";

export const metadata: Metadata = {
  title: `Catalogue importé | ${BRAND_NAME}`,
  description:
    "Toutes les fiches et images importées depuis le catalogue du crawler, avec le lien vers leur page sur le site.",
};

export const dynamic = "force-dynamic";

const PER_PAGE = 24;

function normalise(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/**
 * Browsable index of the imported catalogue (data/catalog.json). Every fiche
 * links to the route it reproduces on the site, so the import can be checked
 * end to end.
 */
export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; category?: string }>;
}) {
  const { q, page: pageParam, category } = await searchParams;

  let items = getCatalogItems();
  if (category) {
    items = items.filter((item) => item.category === category);
  }
  if (q && q.trim()) {
    const terms = normalise(q).split(/\s+/).filter(Boolean);
    items = items.filter((item) => {
      const text = normalise(
        [item.name, item.title, item.description, item.category, item.path]
          .filter(Boolean)
          .join(" ")
      );
      return terms.every((term) => text.includes(term));
    });
  }

  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(Math.max(1, Number(pageParam ?? 1) || 1), pages);
  const slice = items.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const categories = [
    ...new Set(getCatalogItems().map((item) => item.category).filter(Boolean)),
  ].sort((a, b) => String(a).localeCompare(String(b), "fr"));

  const totalImages = getCatalogItems().reduce((n, item) => n + item.images.length, 0);

  const hrefFor = (params: Record<string, string | number | undefined>) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === "") continue;
      search.set(key, String(value));
    }
    const query = search.toString();
    return query ? `/catalogue/?${query}` : "/catalogue/";
  };

  return (
    <div className="shop">
      <div className="shop__container">
        <header className="shop-header">
          <h1>Catalogue importé</h1>
          <p>
            {getCatalogItems().length} fiches et {totalImages} images reprises du catalogue du
            crawler. Chaque fiche pointe vers la page correspondante du site.
          </p>
        </header>

        <form className="catalog-index__filters" action="/catalogue/" method="get">
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Rechercher une fiche"
            aria-label="Rechercher une fiche"
          />
          <select name="category" defaultValue={category ?? ""} aria-label="Catégorie">
            <option value="">Toutes les catégories</option>
            {categories.map((item) => (
              <option key={String(item)} value={String(item)}>
                {String(item)}
              </option>
            ))}
          </select>
          <button className="shop-button shop-button--ghost" type="submit">
            Filtrer
          </button>
        </form>

        <p>
          {items.length} fiche{items.length > 1 ? "s" : ""} — page {current} sur {pages}
        </p>

        {slice.length === 0 ? (
          <p className="shop-empty">Aucune fiche ne correspond à cette recherche.</p>
        ) : (
          <ul className="product-grid">
            {slice.map((item) => (
              <li className="product-tile" key={item.id}>
                <span className="product-tile__badge" data-tone={item.images.length ? "in" : "out"}>
                  {item.images.length} image{item.images.length > 1 ? "s" : ""}
                </span>
                <Link href={item.path} className="product-tile__media">
                  {item.coverImage ? (
                    <img src={item.coverImage} alt={item.name} loading="lazy" />
                  ) : null}
                </Link>
                <Link href={item.path}>
                  <h2 className="product-tile__name">{item.name}</h2>
                </Link>
                <p className="product-tile__meta">{item.category ?? item.pageType ?? "Page"}</p>
                <div className="product-tile__footer">
                  <code style={{ fontSize: 11, wordBreak: "break-all" }}>{item.path}</code>
                </div>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 ? (
          <ul className="shop-pagination">
            {current > 1 ? (
              <li>
                <Link href={hrefFor({ q, category, page: current - 1 })} rel="prev">
                  Précédent
                </Link>
              </li>
            ) : null}
            <li>
              <span aria-current="page">
                {current} / {pages}
              </span>
            </li>
            {current < pages ? (
              <li>
                <Link href={hrefFor({ q, category, page: current + 1 })} rel="next">
                  Suivant
                </Link>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
