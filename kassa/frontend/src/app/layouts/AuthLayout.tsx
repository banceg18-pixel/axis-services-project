import { Link, Outlet } from 'react-router'
import { BadgeCheck, Link2, ShieldCheck, Wallet } from 'lucide-react'
import { Logo } from '@/design-system'

const POINTS = [
  { icon: ShieldCheck, text: 'Non custodial : Kassa ne détient jamais vos fonds.' },
  { icon: Link2, text: 'Pages de paiement hébergées et API pour développeurs.' },
  { icon: BadgeCheck, text: 'Chaque transfert vérifié sur la blockchain TRON.' },
]

/**
 * Écrans d'authentification en plein écran (100 % de la hauteur, sans défilement sur ordinateur) :
 * formulaire à gauche, panneau cyan illustré à droite. Sur mobile, seul le formulaire est affiché.
 */
export function AuthLayout() {
  return (
    <div className="ks-auth">
      <div className="ks-auth__panel">
        <header className="ks-auth__top">
          <Logo />
          <Link to="/" className="ks-small ks-muted">Retour au site</Link>
        </header>
        <main id="contenu" className="ks-auth__form">
          <div style={{ width: '100%', maxWidth: 420 }}>
            <Outlet />
          </div>
        </main>
        <footer className="ks-auth__legal">
          <Link to="/legal/terms">Conditions d'utilisation</Link>
          <Link to="/legal/privacy">Confidentialité</Link>
        </footer>
      </div>
      <aside className="ks-auth__aside" aria-label="Kassa en bref">
        <div>
          <p className="ks-auth__tag">Recevez des USDT sur le réseau TRON, directement sur l'adresse que vous contrôlez.</p>
          <ul className="ks-auth__points">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <Icon size={18} aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="ks-auth__art" aria-hidden="true">
          <div className="ks-auth__card">
            <div className="ks-row" style={{ justifyContent: 'space-between' }}>
              <span className="ks-row" style={{ gap: 10 }}>
                <span className="ks-auth__ic"><Wallet size={16} /></span>
                <span>
                  <b>CMD-1042</b>
                  <small>Paiement reçu sur votre adresse</small>
                </span>
              </span>
              <span className="ks-dot ks-dot--ok">Confirmé</span>
            </div>
            <p className="ks-auth__amount">100,00 <span>USDT</span></p>
            <div className="ks-progress"><i style={{ width: '100%' }} /></div>
            <small>Vérifié sur TRON · bloc irréversible</small>
          </div>
        </div>
      </aside>
    </div>
  )
}
