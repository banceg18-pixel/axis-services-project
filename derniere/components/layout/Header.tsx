'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { siteConfig } from '@/config/site';
import { primaryMenu, languageMenu } from '@/content/navigation';
import styles from './Header.module.css';

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [openDesktop, setOpenDesktop] = useState<string | null>(null);
  const [openAcc, setOpenAcc] = useState<string | null>(null);
  const langRef = useRef<HTMLLIElement>(null);

  // Fermer le menu mobile au changement de route (MISSION §15)
  useEffect(() => {
    setMobileOpen(false);
    setOpenDesktop(null);
    setLangOpen(false);
  }, [pathname]);

  // Verrouillage du défilement quand le drawer est ouvert (MISSION §15, §45.12)
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Échap ferme drawer + dropdowns
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setOpenDesktop(null);
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Clic extérieur ferme le sélecteur de langue
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const phone = siteConfig.contact;

  return (
    <header className={styles.header}>
      {/* ---- Barre supérieure ---- */}
      <div className={styles.topbar}>
        <Container>
          <div className={styles.topbarInner}>
            <ul className={styles.topbarList}>
              <li className={styles.hideMd}>
                <Link href="/a-propos-de-nous/">
                  <span className={styles.dot} /> Plus de {siteConfig.yearsOfExperience} ans
                  d&apos;expérience
                </Link>
              </li>
              <li>
                <Link href="/bureaux/">
                  <span className={styles.dot} /> Plus de {siteConfig.locationsCount} bureaux
                </Link>
              </li>
              <li className={styles.hideMd}>
                <Link href="/estimation-gratuite/">Estimation gratuite</Link>
              </li>
              <li className={styles.hideMd}>
                <a href={siteConfig.rating.url} target="_blank" rel="noopener noreferrer">
                  {siteConfig.rating.value.toString().replace('.', ',')} / {siteConfig.rating.scale}
                </a>
              </li>
            </ul>
            <ul className={styles.topbarList}>
              <li>
                <Link href="/faq/">Service Clients</Link>
              </li>
              <li>
                <Link href="/contact/">Contact</Link>
              </li>
              <li className={styles.lang} ref={langRef}>
                <button
                  className={styles.langBtn}
                  onClick={() => setLangOpen((v) => !v)}
                  aria-expanded={langOpen}
                  aria-haspopup="true"
                >
                  <Icon name="globe" /> Français <Icon name="chevron-down" className={styles.chev} />
                </button>
                {langOpen && (
                  <div className={styles.langMenu} role="menu">
                    {languageMenu.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            </ul>
          </div>
        </Container>
      </div>

      {/* ---- Bandeau principal ---- */}
      <Container>
        <div className={styles.main}>
          <Link href="/" className={styles.logo} aria-label={`${siteConfig.name} — accueil`}>
            <Image
              src={siteConfig.logos.primary}
              alt={siteConfig.name}
              width={150}
              height={56}
              priority
            />
          </Link>

          <div className={styles.actions}>
            <a
              href={`tel:${phone.phoneE164}`}
              className={clsx(styles.action, styles.actionPhone)}
              aria-label={`Appeler le ${phone.phoneDisplay}`}
            >
              <span className={styles.gicoWrap}>
                <Icon name="phone" />
              </span>
              <span className={styles.actionLabel}>
                <small>Plus d&apos;information</small>
                {phone.phoneDisplay}
              </span>
            </a>
            <Link
              href="/planifiez-votre-rendez-vous/"
              className={styles.action}
              aria-label="Prendre un rendez-vous"
            >
              <span className={styles.gicoWrap}>
                <Icon name="calendar" />
              </span>
              <span className={styles.actionLabel}>Prendre un rendez-vous</span>
            </Link>
            <Link href="/bureaux/" className={styles.action} aria-label="Nos bureaux">
              <span className={styles.gicoWrap}>
                <Icon name="location" />
              </span>
              <span className={styles.actionLabel}>Bureaux</span>
            </Link>

            <button
              className={styles.burger}
              aria-label="Ouvrir le menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </Container>

      {/* ---- Navigation principale (desktop) ---- */}
      <nav className={styles.nav} aria-label="Navigation principale">
        <Container>
          <ul className={styles.navList}>
            {primaryMenu.items.map((item) => {
              const hasMenu = !!item.columns?.length;
              const isOpen = openDesktop === item.label;
              return (
                <li
                  key={item.label}
                  className={styles.navItem}
                  data-open={isOpen}
                  onMouseEnter={() => hasMenu && setOpenDesktop(item.label)}
                  onMouseLeave={() => hasMenu && setOpenDesktop(null)}
                >
                  {hasMenu ? (
                    <button
                      className={styles.navLink}
                      aria-expanded={isOpen}
                      onClick={() => setOpenDesktop(isOpen ? null : item.label)}
                    >
                      <span className={styles.navIcon}>
                        {item.icon && <Icon name={item.icon} />}
                      </span>
                      {item.label}
                      <Icon name="chevron-down" className={styles.chev} />
                    </button>
                  ) : (
                    <Link href={item.href} className={styles.navLink}>
                      <span className={styles.navIcon}>
                        {item.icon && <Icon name={item.icon} />}
                      </span>
                      {item.label}
                    </Link>
                  )}

                  {hasMenu && isOpen && (
                    <div className={styles.dropdown}>
                      {item.columns!.map((col, ci) => (
                        <div className={styles.col} key={ci}>
                          {col.heading && (
                            <h3>
                              {col.headingHref ? (
                                <Link href={col.headingHref}>{col.heading}</Link>
                              ) : (
                                col.heading
                              )}
                            </h3>
                          )}
                          <ul>
                            {col.links.map((l) => (
                              <li key={l.href + l.label}>
                                {l.external ? (
                                  <a
                                    href={l.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={l.more ? styles.more : undefined}
                                  >
                                    {l.label}
                                  </a>
                                ) : (
                                  <Link href={l.href} className={l.more ? styles.more : undefined}>
                                    {l.label}
                                  </Link>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </nav>

      {/* ---- Overlay + drawer mobile (monté uniquement à l'ouverture → aucun débordement) ---- */}
      {mobileOpen && (
      <div className={styles.drawerRoot}>
      <div
        className={styles.overlay}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <div className={styles.drawer} role="dialog" aria-label="Menu" aria-modal="true">
        <div className={styles.drawerHead}>
          <Image src={siteConfig.logos.primary} alt={siteConfig.name} width={120} height={44} />
          <button className={styles.drawerClose} aria-label="Fermer le menu" onClick={() => setMobileOpen(false)}>
            <Icon name="cross" />
          </button>
        </div>

        {primaryMenu.items.map((item) => {
          const hasMenu = !!item.columns?.length;
          const isOpen = openAcc === item.label;
          return (
            <div className={styles.acc} key={item.label}>
              {hasMenu ? (
                <>
                  <button
                    className={styles.accHead}
                    aria-expanded={isOpen}
                    onClick={() => setOpenAcc(isOpen ? null : item.label)}
                  >
                    <span>
                      {item.icon && <Icon name={item.icon} />} {item.label}
                    </span>
                    <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} />
                  </button>
                  <div className={styles.accPanel} data-open={isOpen}>
                    <Link href={item.href} onClick={() => setMobileOpen(false)}>
                      Voir « {item.label} »
                    </Link>
                    {item.columns!.map((col, ci) => (
                      <div key={ci}>
                        {col.heading && <h4>{col.heading}</h4>}
                        {col.links.map((l) =>
                          l.external ? (
                            <a key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                              {l.label}
                            </a>
                          ) : (
                            <Link key={l.href + l.label} href={l.href} onClick={() => setMobileOpen(false)}>
                              {l.label}
                            </Link>
                          ),
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <Link href={item.href} className={styles.accHead} onClick={() => setMobileOpen(false)}>
                  <span>
                    {item.icon && <Icon name={item.icon} />} {item.label}
                  </span>
                </Link>
              )}
            </div>
          );
        })}

        <div className={styles.drawerActions}>
          <a href={`tel:${phone.phoneE164}`} className={styles.accHead}>
            <span>
              <Icon name="phone" /> {phone.phoneDisplay}
            </span>
          </a>
          <Link href="/estimation-gratuite/" className={styles.accHead} onClick={() => setMobileOpen(false)}>
            <span>
              <Icon name="euro" /> Estimation gratuite
            </span>
          </Link>
          <div className={styles.acc}>
            <h4 style={{ margin: '0.5rem 0', color: 'var(--grijs-700)' }}>Langue</h4>
            {languageMenu.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={styles.accHead}>
                <span>{l.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      </div>
      )}
    </header>
  );
}

export default Header;
