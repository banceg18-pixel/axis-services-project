import { Link } from 'react-router'
import { CircleCheck, Receipt, Terminal, Zap } from 'lucide-react'
import { Reveal } from './ui'

// Aucun tarif commercial : le taux et la fréquence affichés sont les valeurs de démonstration configurables.
const PLANS = [
  {
    name: 'Mode test',
    icon: <Terminal size={16} />,
    tone: 'violet',
    text: 'Pour intégrer et vérifier tout le parcours avant de recevoir de vrais paiements.',
    price: 'Inclus',
    unit: '',
    points: ['Transferts simulés, clairement identifiés', 'Clés API de test séparées', 'Pages de paiement et webhooks', 'Simulateur de paiements'],
    cta: 'Commencer en mode test',
    to: '/register',
  },
  {
    name: 'Production',
    icon: <Zap size={16} />,
    tone: 'teal',
    text: 'Vous recevez la totalité de chaque paiement. Une commission est calculée sur chaque paiement confirmé.',
    price: '2 %',
    unit: 'par paiement confirmé*',
    points: [
      'Demandes de paiement illimitées',
      'Vérification blockchain de chaque transfert',
      'API REST, webhooks signés',
      'Tableau de bord et export CSV',
      'Détail de chaque commission',
    ],
    cta: 'Créer un compte',
    to: '/register',
    hot: true,
  },
  {
    name: 'Règlement',
    icon: <Receipt size={16} />,
    tone: 'cyan',
    text: 'Les commissions sont regroupées en une facture par période, que vous réglez en USDT.',
    price: 'Mensuel*',
    unit: '',
    points: ['Une facture par période', 'Règlement en USDT', 'Confirmé après vérification on-chain', 'Historique des factures'],
    cta: 'Comment ça marche',
    to: '/pricing',
  },
]

/** Trois cartes de tarification, celle du milieu mise en avant (bandeau cyan, fond encre). */
export function PlanCards() {
  return (
    <>
      <div className="ks-plans">
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.1} className={p.hot ? 'ks-plan ks-plan--hot' : 'ks-plan'}>
            {p.hot ? <div className="ks-plan__ribbon">Modèle Kassa</div> : null}
            <div className="ks-plan__head">
              <div className="ks-plan__name">
                <span className={`ks-icon ks-icon--${p.tone}`} aria-hidden="true">{p.icon}</span>
                <h3 className="ks-t-h6">{p.name}</h3>
              </div>
              <p className="ks-t-body">{p.text}</p>
            </div>
            <div className="ks-plan__body">
              <p className="ks-plan__price">
                {p.price}
                {p.unit ? <small>{p.unit}</small> : null}
              </p>
              <ul>
                {p.points.map((pt) => (
                  <li key={pt}><CircleCheck size={16} aria-hidden="true" />{pt}</li>
                ))}
              </ul>
              <Link to={p.to} className={p.hot ? 'ks-sbtn ks-sbtn--dark ks-sbtn--block' : 'ks-sbtn ks-sbtn--outline ks-sbtn--block'}>
                {p.cta}
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal y={8}>
        <p className="ks-t-small" style={{ textAlign: 'center', marginTop: 32 }}>
          * Valeurs de démonstration configurables (taux, fréquence de facturation), à valider avant tout lancement commercial.
        </p>
      </Reveal>
    </>
  )
}
