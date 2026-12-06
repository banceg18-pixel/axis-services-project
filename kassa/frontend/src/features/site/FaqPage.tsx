import { Link } from 'react-router'
import { CtaBand, Faq, PageHero, Reveal, Section } from './ui'

const GENERAL = [
  {
    q: 'Kassa détient-il mes fonds ?',
    a: 'Non. Kassa est non custodial : le client paie directement votre adresse TRON. Kassa ne peut ni dépenser ni bloquer vos USDT, et ne vous demande jamais votre clé privée ni votre phrase de récupération.',
  },
  {
    q: 'Quelle cryptomonnaie et quel réseau sont pris en charge ?',
    a: 'Pour le MVP, uniquement l’USDT au format TRC-20, sur le réseau TRON Mainnet. Un envoi depuis un autre réseau ou d’un autre token ne sera pas reconnu comme un paiement.',
  },
  {
    q: 'Comment Kassa sait-il qu’un paiement est arrivé ?',
    a: 'Kassa surveille la blockchain et vérifie chaque transfert de façon indépendante (réseau, contrat USDT, destinataire, montant), puis attend que le bloc devienne irréversible avant de confirmer le paiement.',
  },
  {
    q: 'Que se passe-t-il si un client paie le mauvais montant ou trop tard ?',
    a: 'Les paiements insuffisants, excédentaires ou tardifs sont détectés et signalés, jamais ignorés. Selon le cas, la demande passe en « montant insuffisant », en « excédentaire », ou en file de vérification manuelle.',
  },
]

const FEES = [
  {
    q: 'Comment sont calculés les frais ?',
    a: 'Vous recevez la totalité des USDT. Kassa calcule une commission sur chaque paiement confirmé, l’enregistre dans un registre comptable, puis vous la facture périodiquement. Vous réglez ensuite la facture séparément.',
  },
  {
    q: 'Le taux de 2 % est-il définitif ?',
    a: 'Non. C’est une valeur de démonstration configurable. Le taux réel, la fréquence de facturation et les modalités de règlement seront fixés et validés avant tout lancement commercial.',
  },
  {
    q: 'Comment un règlement de commission est-il confirmé ?',
    a: 'Vous envoyez le montant dû à l’adresse de Kassa et soumettez la référence de transaction. Le règlement n’est marqué comme réglé qu’après vérification effective sur la blockchain.',
  },
]

const TECH = [
  {
    q: 'Puis-je tester avant de passer en production ?',
    a: 'Oui. Le mode test utilise des transferts simulés, clairement identifiés, qui ne sont jamais confondus avec des événements blockchain réels. Les clés de test et de production sont séparées.',
  },
  {
    q: 'Kassa propose-t-il une API ?',
    a: <>Oui, une API REST versionnée pour créer des demandes et recevoir des webhooks signés. Voir la <Link to="/developers">documentation développeur</Link>.</>,
  },
]

export function FaqPage() {
  return (
    <>
      <PageHero
        center
        eyebrow="FAQ"
        title="Questions fréquentes"
        lead="Les réponses aux questions les plus courantes sur Kassa, le modèle non custodial, les frais et l'intégration technique."
      />
      <div className="ks-band ks-band--tight">
        <div className="ks-wrap" style={{ maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 72 }}>
          <Section title="Général"><Faq items={GENERAL} /></Section>
          <Section title="Frais et facturation"><Faq items={FEES} /></Section>
          <Section title="Technique"><Faq items={TECH} /></Section>
          <Reveal className="ks-note">
            <div>
              <b>Vous ne trouvez pas votre réponse ?</b>
              <p>Consultez la documentation développeur ou contactez-nous.</p>
              <div className="ks-phero__actions">
                <Link to="/contact" className="ks-sbtn ks-sbtn--dark">Nous contacter</Link>
                <Link to="/developers" className="ks-sbtn ks-sbtn--light">Documentation</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
      <CtaBand />
    </>
  )
}
