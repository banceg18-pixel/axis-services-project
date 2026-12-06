import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { PlanCards } from './PlanCards'
import { Checks, CtaBand, Eyebrow, Faq, Note, PageHero, Reveal, SectionHead } from './ui'

const STEPS = [
  { n: '1', title: 'Le client paie votre adresse', text: 'La totalité du montant en USDT arrive directement sur votre portefeuille TRON. Kassa ne prélève rien sur ce transfert.' },
  { n: '2', title: 'Kassa calcule une commission', text: 'À chaque paiement confirmé sur la blockchain, une commission est calculée une seule fois, selon une règle déterministe, et enregistrée dans un registre comptable.' },
  { n: '3', title: 'Kassa vous facture périodiquement', text: 'Les commissions dues sont regroupées en une facture par période (par exemple mensuelle), avec une date d’échéance.' },
  { n: '4', title: 'Vous réglez la facture', text: 'Vous envoyez le montant dû à l’adresse de Kassa et soumettez la référence de transaction. Le règlement n’est confirmé qu’après vérification on-chain.' },
]

const FAQ = [
  {
    q: 'Kassa prélève-t-il une partie du paiement de mon client ?',
    a: 'Non. La totalité du montant arrive sur votre adresse TRON. La commission est due à Kassa et réglée séparément, sur facture.',
  },
  {
    q: 'Le taux de 2 % est-il définitif ?',
    a: 'Non. C’est une valeur de démonstration configurable. Le taux réel, la fréquence de facturation et les modalités de règlement seront fixés et validés avant tout lancement commercial.',
  },
  {
    q: 'Comment un règlement de commission est-il confirmé ?',
    a: 'Vous envoyez le montant dû à l’adresse de Kassa et soumettez la référence de transaction. Le règlement n’est marqué comme réglé qu’après vérification effective sur la blockchain.',
  },
  {
    q: 'Une même commission peut-elle être facturée deux fois ?',
    a: 'Non. Chaque commission est calculée une seule fois par paiement confirmé et rattachée à une seule facture.',
  },
]

const INCLUDED = [
  'Demandes de paiement illimitées et pages de paiement hébergées',
  'Vérification blockchain indépendante de chaque transfert',
  'API REST, clés de test et de production, webhooks signés',
  'Tableau de bord, historique, export CSV et suivi des commissions',
  'Détail de chaque commission calculée, consultable à tout moment',
]

export function PricingPage() {
  return (
    <>
      <PageHero
        center
        eyebrow="Tarification"
        title="Vous recevez tout. Kassa facture à part."
        lead="Un modèle simple et transparent : vous recevez l'intégralité de vos paiements, et Kassa facture une commission sur les paiements confirmés, réglée périodiquement."
      />
      <div className="ks-band ks-band--tight" style={{ paddingTop: 0, background: 'linear-gradient(180deg, #f2fbfd 0%, #fff 40%)' }}>
        <div className="ks-wrap">
          <PlanCards />
        </div>
      </div>

      <section className="ks-band ks-band--tight">
        <div className="ks-wrap">
          <SectionHead eyebrow="Facturation" title="Comment fonctionne la facturation" lead="Quatre étapes, du paiement de votre client au règlement de la commission." />
          <div className="ks-fgrid ks-fgrid--4">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1} className="ks-step">
                <span className="ks-step__num">0{s.n}</span>
                <div className="ks-step__copy">
                  <h3 className="ks-t-h6">{s.title}</h3>
                  <p className="ks-t-body">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="ks-band ks-band--tight">
        <div className="ks-wrap ks-split" style={{ alignItems: 'start' }}>
          <div className="ks-head">
            <Reveal y={8}><Eyebrow>Exemple illustratif</Eyebrow></Reveal>
            <Reveal delay={0.1}><h2 className="ks-t-h2">Ce que vous recevez, ce que vous devez</h2></Reveal>
            <Reveal delay={0.2}><p className="ks-t-lead">Valeurs d’exemple, à seule fin d’explication — non contractuelles.</p></Reveal>
            <Reveal delay={0.3} className="ks-head" style={{ marginTop: 16, gap: 16 }}>
              <h3 className="ks-t-h6">Ce qui est inclus</h3>
              <Checks items={INCLUDED} />
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <table className="ks-compare">
              <tbody>
                <tr><td>Montant payé par le client</td><td style={{ textAlign: 'right' }}>100 USDT</td></tr>
                <tr><td>Reçu sur votre adresse</td><td style={{ textAlign: 'right' }}>100 USDT</td></tr>
                <tr><td>Commission Kassa (taux d&apos;exemple 2 %)</td><td style={{ textAlign: 'right' }}>2 USDT</td></tr>
                <tr><td>Montant après commission, avant vos autres coûts</td><td style={{ textAlign: 'right', color: 'var(--ink)' }}>98 USDT</td></tr>
              </tbody>
            </table>
            <p className="ks-t-small" style={{ marginTop: 16 }}>
              La commission est due à Kassa et réglée séparément ; elle n&apos;est pas prélevée sur le transfert du client.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="ks-band ks-band--soft">
        <div className="ks-wrap" style={{ maxWidth: 960 }}>
          <SectionHead center title="Questions fréquentes" />
          <Faq items={FAQ} />
          <Reveal y={8} className="ks-head ks-head--center">
            <Link to="/faq" className="ks-more" style={{ marginTop: 32 }}>Toutes les questions <ChevronRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      <Reveal y={8}>
        <div className="ks-wrap" style={{ paddingTop: 64 }}>
          <Note tone="warn" title="Tarif non encore validé">
            Le taux de commission, la fréquence de facturation et les modalités de règlement sont des paramètres
            configurables. Les valeurs utilisées en démonstration (par exemple 2 % par paiement, facturation mensuelle) ne
            constituent pas un tarif commercial définitif et doivent être validées avant tout lancement.
          </Note>
        </div>
      </Reveal>
      <CtaBand />
    </>
  )
}
