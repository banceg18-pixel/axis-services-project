import Link from 'next/link';
import styles from './Breadcrumb.module.css';

export interface Crumb {
  label: string;
  href: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Fil d'Ariane" className={styles.breadcrumb}>
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.href}>
              {last ? (
                <span aria-current="page">{c.label}</span>
              ) : (
                <>
                  <Link href={c.href}>{c.label}</Link>
                  <span className={styles.sep} aria-hidden="true">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Construit un fil d'Ariane en français à partir du chemin d'URL. */
export function crumbsFromPath(pathname: string, titleOverride?: Record<string, string>): Crumb[] {
  const parts = pathname.replace(/^\/|\/$/g, '').split('/').filter(Boolean);
  const crumbs: Crumb[] = [{ label: 'Accueil', href: '/' }];
  let acc = '';
  for (const part of parts) {
    acc += `/${part}`;
    const label =
      titleOverride?.[acc + '/'] ||
      titleOverride?.[part] ||
      decodeURIComponent(part)
        .replace(/-/g, ' ')
        .replace(/^\w/, (c) => c.toUpperCase());
    crumbs.push({ label, href: `${acc}/` });
  }
  return crumbs;
}

export default Breadcrumb;
