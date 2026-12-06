import { Link } from 'react-router'
import { Building2, Globe, ShoppingBag, Code2, ShieldCheck } from 'lucide-react'
import { FeatureCard, Note, PublicPage, Section } from './ui'

const SOLUTIONS = [
  {
    icon: ShoppingBag,
    title: 'Commerçants en ligne',
    text: "Encaissez vos ventes en USDT avec une page de paiement prête à partager. Suivez les paiements confirmés et exportez votre historique pour votre comptabilité.",
  },
  {
    icon: Globe,
    title: 'Plateformes et places de marché',
    text: "Générez une demande par commande via l'API, avec votre référence interne et une URL de retour. Les webhooks signés tiennent votre système à jour en temps réel.",
  },
  {
    icon: Code2,
    title: 'Développeurs et services',
    text: "Intégrez les paiements en quelques appels REST, testez de bout en bout en mode test (transferts simulés) avant de passer en production.",
  },
  {
    icon: Building2,
    title: 'Entreprises',
    text: "Centralisez vos encaissements USDT sur une adresse que vous contrôlez, avec un suivi des commissions et des factures, et un journal d'audit des actions.",
  },
]

export function SolutionsPage() {
  return (
    <PublicPage
      eyebrow="Solutions"
      title="Une solution pour chaque façon de vendre."
      muted={['pour', 'chaque', 'façon', 'de', 'vendre.']}
      lead="Kassa s'adapte à la façon dont vous vendez : page de paiement à partager, intégration API, ou les deux. Dans tous les cas, les USDT arrivent directement sur votre adresse."
      actions={
        <>
          <Link to="/register" className="ks-sbtn ks-sbtn--dark">Créer un compte</Link>
          <Link to="/pricing" className="ks-sbtn ks-sbtn--light">Voir la tarification</Link>
        </>
      }
    >
      <Section eyebrow="Usages" title="À chaque usage, le bon point de départ">
        <div className="ks-fgrid">
          {SOLUTIONS.map(({ icon: Icon, title, text }, i) => (
            <FeatureCard key={title} delay={(i % 2) * 0.1} icon={<Icon size={16} />} title={title}>
              <p className="ks-t-body">{text}</p>
            </FeatureCard>
          ))}
        </div>
      </Section>

      <Note title="Modèle non custodial" icon={<ShieldCheck size={16} />}>
        Kassa ne détient jamais vos fonds : le client paie votre adresse TRON directement. Kassa facilite la création des
        demandes, la vérification des transactions et le suivi commercial, mais ne peut ni dépenser ni bloquer vos USDT.
      </Note>
    </PublicPage>
  )
}
