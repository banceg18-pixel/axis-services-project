import { Outlet } from 'react-router'

/** Page de paiement hébergée : carte de 420px avec shadow-pop, plein écran sur mobile. */
export function PayLayout() {
  return (
    <div className="ks-pay">
      <main id="contenu" className="ks-pay__box">
        <Outlet />
        <div className="ks-pay__foot">
          <span>Paiement direct au commerçant</span>
          <span>Kassa</span>
        </div>
      </main>
    </div>
  )
}
