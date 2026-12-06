import Link from "next/link";

export interface HeroImage {
  /** Large WebP (about 1200 px wide). */
  src: string;
  /** Smaller WebP for tablets, when there is one. */
  small?: string;
  alt: string;
}

/**
 * Header of the service and about pages: breadcrumb, eyebrow, title (its
 * <strong> part in gold), intro and actions on the navy band, the page's own
 * photo beside them on wide screens.
 */
export default function ServiceHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  image?: HeroImage;
  /** Trail after "Accueil"; the last entry is the current page. */
  crumbs: { label: string; href?: string }[];
  /** Buttons under the intro. */
  children?: React.ReactNode;
}) {
  return (
    <section className="svc-hero">
      <div className="svc-container svc-hero__inner">
        <div className="svc-hero__text">
          <nav className="svc-crumbs" aria-label="Fil d'Ariane">
            <ol>
              <li>
                <Link href="/">Accueil</Link>
              </li>
              {crumbs.map((crumb, index) => (
                <li key={crumb.label} aria-current={index === crumbs.length - 1 ? "page" : undefined}>
                  {crumb.href && index < crumbs.length - 1 ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
                </li>
              ))}
            </ol>
          </nav>
          <p className="svc-hero__eyebrow">{eyebrow}</p>
          <h1 className="svc-hero__title">{title}</h1>
          {intro ? <p className="svc-hero__intro">{intro}</p> : null}
          {children ? <div className="svc-hero__actions">{children}</div> : null}
        </div>
        {image ? (
          <div className="svc-hero__media">
            <picture>
              {image.small ? <source srcSet={image.small} media="(max-width: 1199px)" type="image/webp" /> : null}
              <img src={image.src} alt={image.alt} width={1200} height={800} fetchPriority="high" />
            </picture>
          </div>
        ) : null}
      </div>
    </section>
  );
}
