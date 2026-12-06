import Link from "next/link";
import Breadcrumbs, { type Crumb } from "@/components/shop/Breadcrumbs";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/server/types";

/**
 * Renders a fiche imported from the standalone crawler catalogue
 * (data/catalog.json + public/catalog/**).
 *
 * The site crawl that produced crawl-data/blocks stopped short of ~160 pages
 * the catalogue did reach — the news archive, the FAQ answers, the buy guides,
 * the blog. Those routes are served from here instead of 404-ing, with the
 * catalogue's own copy and its downloaded images.
 */
export default function CatalogTemplate({
  item,
  showPrice = true,
}: {
  item: CatalogItem;
  /** Off on the metal-quote pages, where the live panel above is authoritative. */
  showPrice?: boolean;
}) {
  const paragraphs = (item.description ?? "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const crumbs: Crumb[] = [{ label: "Accueil", href: "/" }];
  const segments = item.path.split("/").filter(Boolean);
  let walked = "";
  segments.forEach((segment, index) => {
    walked += `/${segment}`;
    const isLast = index === segments.length - 1;
    crumbs.push({
      label: isLast
        ? item.name
        : segment.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()),
      href: isLast ? null : `${walked}/`,
    });
  });

  const [cover, ...rest] = item.images;
  const specs = Object.entries(item.specs ?? {}).filter(([, value]) => Boolean(value));

  return (
    <div className="shop catalog-page">
      <div className="shop__container">
        <Breadcrumbs items={crumbs} />

        <article>
          <header className="shop-header">
            <h1>{item.name}</h1>
            {item.category ? <p>{item.category}</p> : null}
            {showPrice && item.price != null ? (
              <p className="product-buybox__price">{formatPrice(item.price)}</p>
            ) : null}
          </header>

          {cover ? (
            <figure className="catalog-cover">
              <img
                src={cover.src}
                alt={cover.alt}
                width={cover.width ?? undefined}
                height={cover.height ?? undefined}
              />
            </figure>
          ) : null}

          {item.shortDescription ? (
            <p className="catalog-lead">{item.shortDescription}</p>
          ) : null}

          <div className="catalog-body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {specs.length > 0 ? (
            <table className="product-features">
              <tbody>
                {specs.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{String(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}

          {rest.length > 0 ? (
            <section className="catalog-gallery">
              <h2>Galerie</h2>
              <ul>
                {rest.map((image) => (
                  <li key={image.src}>
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      width={image.width ?? undefined}
                      height={image.height ?? undefined}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="shop-note">
            Une question sur ce produit ? <Link href="/contact/">Contactez-nous</Link> ou{" "}
            <Link href="/planifiez-votre-rendez-vous/">prenez rendez-vous</Link> dans l&rsquo;un de
            nos <Link href="/bureaux/">bureaux</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}
