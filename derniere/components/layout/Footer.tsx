import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { NewsletterForm } from '@/features/newsletter/NewsletterForm';
import { CookieSettingsButton } from '@/components/layout/CookieSettingsButton';
import { siteConfig } from '@/config/site';
import { footerColumns, footerBottomLinks } from '@/content/navigation';
import styles from './Footer.module.css';

const socialSvg: Record<string, React.ReactNode> = {
  facebook: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 1.62c-3.15 0-3.52.01-4.76.07-1.15.05-1.77.24-2.19.41-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.17.42-.36 1.04-.41 2.19-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.05 1.15.24 1.77.41 2.19.21.55.47.94.88 1.35.41.41.8.67 1.35.88.42.17 1.04.36 2.19.41 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c1.15-.05 1.77-.24 2.19-.41.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.17-.42.36-1.04.41-2.19.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.05-1.15-.24-1.77-.41-2.19a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.42-.17-1.04-.36-2.19-.41-1.24-.06-1.61-.07-4.76-.07Zm0 2.76a5.3 5.3 0 1 0 0 10.6 5.3 5.3 0 0 0 0-10.6Zm0 8.74a3.44 3.44 0 1 1 0-6.88 3.44 3.44 0 0 1 0 6.88Zm5.5-8.94a1.24 1.24 0 1 1-2.48 0 1.24 1.24 0 0 1 2.48 0Z" />
    </svg>
  ),
};

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      {/* Bande CTA */}
      <div className={styles.ctaBand}>
        <Container>
          <div className={styles.ctaBandInner}>
            <Button href="/vente-aux-encheres/" variant="diap" icon="veiling-hamer">
              Vente aux enchères
            </Button>
            <Button href="/vendre/" variant="cta" icon="euro">
              Vendre
            </Button>
            <Button href="/planifiez-votre-rendez-vous/" variant="diap" icon="calendar">
              Planifiez votre rendez-vous
            </Button>
          </div>
        </Container>
      </div>

      <Container>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Image
              src={siteConfig.logos.footer}
              alt={siteConfig.name}
              width={150}
              height={54}
            />
            <p>{siteConfig.description}</p>
            <div className={styles.social}>
              <span style={{ fontWeight: 700 }}>Suivez-nous</span>
              {siteConfig.social.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                  {socialSvg[s.platform] ?? s.label}
                </a>
              ))}
            </div>
            <p className={styles.disclaimer}>{siteConfig.investmentDisclaimer}</p>
          </div>

          <div className={styles.cols}>
            {footerColumns.map((col) => (
              <div className={styles.col} key={col.heading}>
                <h3>{col.heading}</h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.href + l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href}>{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div className={styles.newsletter}>
          <h3>Vous voulez être le premier à le savoir ?</h3>
          <p>
            Actualités, conseils et promotions sur l&apos;or, l&apos;argent et les bijoux directement
            dans votre boîte mail.
          </p>
          <NewsletterForm />
        </div>

        {/* Bas de page */}
        <div className={styles.bottom}>
          <div className={styles.bottomLinks}>
            <span>
              &copy; {year} {siteConfig.copyrightHolder}
            </span>
            <a href={siteConfig.rating.url} target="_blank" rel="noopener noreferrer" className={styles.rating}>
              {siteConfig.rating.value.toString().replace('.', ',')} / {siteConfig.rating.scale} —{' '}
              {siteConfig.rating.count} avis
            </a>
          </div>
          <div className={styles.bottomLinks}>
            {footerBottomLinks.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
            <CookieSettingsButton className={styles.cookieBtn} />
          </div>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
