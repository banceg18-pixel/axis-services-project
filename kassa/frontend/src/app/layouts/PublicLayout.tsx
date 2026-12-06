import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { ChevronDown, Menu, X } from 'lucide-react'
import { Logo } from '@/design-system'

interface MenuItem {
  to: string
  label: string
  hint: string
}

interface MenuGroup {
  label: string
  items: MenuItem[]
}

const PRODUCT_MENU: MenuGroup[] = [
  {
    label: 'Produit',
    items: [
      { to: '/features', label: 'Fonctionnalités', hint: 'Demandes, pages de paiement, vérification' },
      { to: '/solutions', label: 'Solutions', hint: 'Pour chaque façon de vendre' },
      { to: '/pricing', label: 'Tarification', hint: 'Une commission par paiement confirmé' },
    ],
  },
  {
    label: 'Développeurs',
    items: [
      { to: '/developers', label: 'API REST', hint: 'Clés de test et de production' },
      { to: '/developers#webhooks', label: 'Webhooks', hint: 'Notifications signées HMAC-SHA256' },
    ],
  },
  {
    label: 'Confiance',
    items: [
      { to: '/security', label: 'Sécurité', hint: 'Non custodial par conception' },
      { to: '/legal/payments', label: 'Paiements et remboursements', hint: 'Fonctionnement détaillé' },
    ],
  },
]

const RESOURCES_MENU: MenuGroup[] = [
  {
    label: 'Aide',
    items: [
      { to: '/faq', label: 'Questions fréquentes', hint: 'Frais, réseau, intégration' },
      { to: '/contact', label: 'Contact', hint: 'Assistance et signalements' },
    ],
  },
  {
    label: 'Documentation',
    items: [
      { to: '/developers', label: 'Documentation', hint: 'Créer une demande en un appel' },
      { to: '/security', label: 'Sécurité', hint: 'Mesures en place' },
    ],
  },
  {
    label: 'Juridique',
    items: [
      { to: '/legal/terms', label: "Conditions d'utilisation", hint: 'Version à faire valider' },
      { to: '/legal/privacy', label: 'Confidentialité', hint: 'Version à faire valider' },
    ],
  },
]

// eslint-disable-next-line react-refresh/only-export-components -- configuration de navigation partagée.
export const PUBLIC_LINKS = [
  { to: '/features', label: 'Fonctionnalités' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/pricing', label: 'Tarification' },
  { to: '/security', label: 'Sécurité' },
  { to: '/developers', label: 'Développeurs' },
  { to: '/faq', label: 'FAQ' },
]

const FOOTER_COLUMNS: Array<{ title: string; links: Array<{ to: string; label: string }> }> = [
  {
    title: 'Produit',
    links: [
      { to: '/features', label: 'Fonctionnalités' },
      { to: '/solutions', label: 'Solutions' },
      { to: '/pricing', label: 'Tarification' },
      { to: '/security', label: 'Sécurité' },
      { to: '/developers', label: 'Développeurs' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { to: '/faq', label: 'FAQ' },
      { to: '/contact', label: 'Contact' },
      { to: '/login', label: 'Connexion' },
      { to: '/register', label: 'Créer un compte' },
    ],
  },
  {
    title: 'Juridique',
    links: [
      { to: '/legal/terms', label: "Conditions d'utilisation" },
      { to: '/legal/privacy', label: 'Confidentialité' },
      { to: '/legal/payments', label: 'Paiements et remboursements' },
    ],
  },
]

type MenuKey = 'product' | 'resources'

/** Site public : barre blanche de 68 px, méga-menus au survol, menu plein écran sur mobile. */
export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menu, setMenu] = useState<MenuKey | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setMenu(null)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(null)
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openMenu = (key: MenuKey) => {
    window.clearTimeout(closeTimer.current)
    setMenu(key)
  }
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenu(null), 120)
  }

  const groups = menu === 'product' ? PRODUCT_MENU : RESOURCES_MENU

  return (
    <MotionConfig reducedMotion="user">
      <div className="ks-site">
        <header className="ks-snav" onMouseLeave={scheduleClose}>
          <div className="ks-snav__bar">
            <Logo />
            <nav aria-label="Navigation principale" className="ks-snav__links">
              <button
                type="button"
                className="ks-snav__link"
                aria-expanded={menu === 'product'}
                onMouseEnter={() => openMenu('product')}
                onClick={() => setMenu(menu === 'product' ? null : 'product')}
              >
                Produit
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <NavLink to="/solutions" className="ks-snav__link" onMouseEnter={scheduleClose}>Solutions</NavLink>
              <NavLink to="/pricing" className="ks-snav__link" onMouseEnter={scheduleClose}>Tarification</NavLink>
              <NavLink to="/developers" className="ks-snav__link" onMouseEnter={scheduleClose}>Développeurs</NavLink>
              <button
                type="button"
                className="ks-snav__link"
                aria-expanded={menu === 'resources'}
                onMouseEnter={() => openMenu('resources')}
                onClick={() => setMenu(menu === 'resources' ? null : 'resources')}
              >
                Ressources
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </nav>
            <div className="ks-snav__actions">
              <Link to="/login" className="ks-sbtn ks-sbtn--light">Connexion</Link>
              <Link to="/register" className="ks-sbtn ks-sbtn--dark">Créer un compte</Link>
            </div>
            <button
              type="button"
              className="ks-snav__burger"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>

          <AnimatePresence>
            {menu ? (
              <motion.div
                key="mega"
                className="ks-mega"
                onMouseEnter={() => openMenu(menu)}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              >
                <div className="ks-mega__inner">
                  {groups.map((group) => (
                    <div key={group.label} className="ks-mega__col">
                      <p className="ks-eyebrow">{group.label}</p>
                      {group.items.map((item) => (
                        <Link key={item.to + item.label} to={item.to} className="ks-mega__item">
                          <b>{item.label}</b>
                          <span>{item.hint}</span>
                        </Link>
                      ))}
                    </div>
                  ))}
                  <Link to="/register" className="ks-mega__promo">
                    <div className="ks-mega__promo-art" aria-hidden="true">
                      <div className="ks-pill2">
                        <span className="ks-dot ks-dot--ok">Confirmé</span>
                        <b style={{ fontFamily: 'var(--font-num)', fontWeight: 600 }}>100,00 USDT</b>
                      </div>
                    </div>
                    <p>
                      <b className="ks-t-h6" style={{ display: 'block', marginBottom: 6 }}>Essayez Kassa en mode test</b>
                      <span className="ks-t-small">Transferts simulés, clairement identifiés, pour tester tout le parcours avant la production.</span>
                    </p>
                  </Link>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.nav
              aria-label="Navigation mobile"
              className="ks-mobile-menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {[...PRODUCT_MENU, ...RESOURCES_MENU.slice(0, 1)].map((group) => (
                <div key={group.label}>
                  <p className="ks-eyebrow">{group.label}</p>
                  {group.items.map((item) => (
                    <Link key={item.to + item.label} to={item.to}>{item.label}</Link>
                  ))}
                </div>
              ))}
              <div className="ks-mobile-menu__cta">
                <Link to="/login" className="ks-sbtn ks-sbtn--outline ks-sbtn--lg">Connexion</Link>
                <Link to="/register" className="ks-sbtn ks-sbtn--dark ks-sbtn--lg">Créer un compte</Link>
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>

        <main id="contenu">
          <Outlet />
        </main>

        <footer className="ks-sfoot">
          <div className="ks-wrap">
            <div className="ks-sfoot__top">
              <div className="ks-sfoot__brand">
                <Logo />
                <p>Paiements USDT (TRC-20) non custodiaux pour les commerçants : les fonds vont directement de vos clients à votre portefeuille.</p>
              </div>
              {FOOTER_COLUMNS.map((col) => (
                <nav key={col.title} aria-label={col.title} className="ks-sfoot__col">
                  <h2>{col.title}</h2>
                  {col.links.map((link) => (
                    <Link key={link.to} to={link.to}>{link.label}</Link>
                  ))}
                </nav>
              ))}
            </div>
            <p className="ks-sfoot__word" aria-hidden="true">kassa</p>
            <div className="ks-sfoot__bottom">
              <span>© {new Date().getFullYear()} Kassa. Tous droits réservés.</span>
              <span>USDT · TRC-20 · TRON</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  )
}
