import { Link } from 'react-router'
import { Bell, Blocks, CodeXml, LayoutDashboard, Link2, Percent, ReceiptText, ShieldCheck, Wallet, Webhook } from 'lucide-react'
import { FeatureCard, Note, PublicPage, Section } from './ui'

const FEATURES = [
  {
    icon: Link2,
    title: 'Demandes de paiement',
    text: "Créez une demande en USDT depuis votre espace ou via l'API. Chaque demande reçoit un montant exact unique pour faciliter le rattachement du virement.",
  },
  {
    icon: Wallet,
    title: 'Pages de paiement hébergées',
    text: 'Partagez un lien Kassa : votre client y trouve le montant exact, votre adresse, un QR code et le statut en direct. Aucune donnée sensible n’y est exposée.',
  },
  {
    icon: ShieldCheck,
    title: 'Vérification blockchain',
    text: "Chaque transfert est vérifié de façon indépendante sur TRON : bon réseau, bon contrat USDT, bon destinataire, bon montant, et finalité (bloc irréversible) avant de confirmer.",
  },
  {
    icon: Percent,
    title: 'Commissions et facturation',
    text: 'Vous recevez la totalité des USDT. Kassa calcule une commission par paiement confirmé et la facture périodiquement ; vous la réglez ensuite, avec le détail de chaque calcul.',
  },
  {
    icon: CodeXml,
    title: 'API pour développeurs',
    text: "API REST versionnée avec clés de test et de production, idempotence et limitation de débit, pour intégrer les paiements à votre site ou application.",
  },
  {
    icon: Webhook,
    title: 'Webhooks signés',
    text: 'Recevez une notification signée (HMAC-SHA256) à chaque changement de statut, avec nouvelles tentatives en cas d’échec et protection contre le rejeu.',
  },
  {
    icon: LayoutDashboard,
    title: 'Tableau de bord',
    text: "Suivez vos paiements, demandes, commissions et factures. Les indicateurs proviennent des données réelles, jamais de chiffres fictifs.",
  },
  {
    icon: ReceiptText,
    title: 'Historique et export',
    text: 'Recherchez, filtrez et exportez vos demandes de paiement en CSV. Chaque transaction garde l’historique de ses changements de statut.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    text: "Soyez averti par e-mail des paiements confirmés, des vérifications manuelles requises et des échéances de facture, selon vos préférences.",
  },
]

export function FeaturesPage() {
  return (
    <PublicPage
      eyebrow="Fonctionnalités"
      title="Encaissez en USDT. Gardez le contrôle."
      muted={['Gardez', 'le', 'contrôle.']}
      lead="Tout ce qu'il faut pour encaisser des USDT (TRC-20) sur TRON sans confier vos fonds à un tiers : Kassa crée, héberge et vérifie, vous gardez le contrôle de votre adresse."
      actions={
        <>
          <Link to="/register" className="ks-sbtn ks-sbtn--dark">Créer un compte</Link>
          <Link to="/developers" className="ks-sbtn ks-sbtn--light">Documentation développeur</Link>
        </>
      }
    >
      <Section eyebrow="De la demande au paiement vérifié" title="Un seul espace pour tout le parcours">
        <div className="ks-fgrid ks-fgrid--3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <FeatureCard key={title} delay={(i % 3) * 0.1} icon={<Icon size={16} />} title={title}>
              <p className="ks-t-body">{text}</p>
            </FeatureCard>
          ))}
        </div>
      </Section>

      <Note title="Un seul réseau pour le MVP" icon={<Blocks size={16} />}>
        USDT au format TRC-20, sur TRON Mainnet. Un envoi depuis un autre réseau ou d’un autre token ne sera pas reconnu
        comme un paiement.
      </Note>
    </PublicPage>
  )
}
