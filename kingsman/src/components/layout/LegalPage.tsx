import Link from "next/link";
import { SmoothScroll } from "@/animations/smooth-scroll";
import { site } from "@/content/kingsman";
import { legalPages, type LegalPageContent } from "@/content/legal";
import { Icon } from "../ui/Icon";
import { Footer } from "./Footer";
import { LegalBody } from "./LegalBody";
import { Navbar } from "./Navbar";
import { HelpCard, PageHero } from "./PageHero";
import styles from "./LegalPage.module.css";

/**
 * Satellite pages (legal, 404, thank-you) reuse the navbar/footer; in-page
 * anchors point back to the home page. Each page opens with its own dark
 * PageHero, which the navbar reads as a dark section.
 */
export function PageFrame({ children }: { children: React.ReactNode }) {
  const nav = { ...site.nav, links: site.nav.links.map((l) => ({ ...l, href: l.href.startsWith("#") ? `/${l.href}` : l.href })) };
  return (
    <div data-theme="kingsman">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <SmoothScroll />
      <Navbar brand={site.brand} nav={nav} variant="pill" />
      <main id="contenu" className={`${styles.main} surface-light`} data-nav-theme="light" tabIndex={-1}>
        {children}
      </main>
      <Footer brand={site.brand} content={site.footer} surface="dark" />
    </div>
  );
}

const DOCS = [legalPages.mentions, legalPages.privacy, legalPages.terms];

export function LegalPage({ page }: { page: LegalPageContent }) {
  return (
    <PageFrame>
      <PageHero title={page.title} text={page.description}>
        <nav aria-label="Documents légaux" className={styles.docs}>
          <ul>
            {DOCS.map((d) => (
              <li key={d.slug}>
                <Link href={`/${d.slug}/`} aria-current={d.slug === page.slug ? "page" : undefined} className={styles.docLink}>
                  {d.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <LegalBody sections={page.sections} />

      <nav aria-label="Autres documents" className={styles.others}>
        <ul>
          {DOCS.filter((d) => d.slug !== page.slug).map((d) => (
            <li key={d.slug}>
              <Link href={`/${d.slug}/`} className={styles.other}>
                <span className={styles.otherKicker}>Document</span>
                <span className={styles.otherTitle}>{d.title}</span>
                <span className={styles.otherText}>{d.description}</span>
                <span className={styles.otherArrow} aria-hidden="true">
                  <Icon name="arrow" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <HelpCard title="Une question sur ce document ?" />
    </PageFrame>
  );
}
