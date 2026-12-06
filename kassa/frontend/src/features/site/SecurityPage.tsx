import { Link } from 'react-router'
import { KeyRound, Lock, ScrollText, ShieldCheck, TriangleAlert } from 'lucide-react'
import { Checks, FeatureCard, Note, PublicPage, Section } from './ui'

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Non custodial par conception',
    points: [
      'Les paiements vont du client directement à votre adresse TRON.',
      'Kassa ne demande jamais votre clé privée ni votre phrase de récupération.',
      'Aucune fonction ne permet à Kassa de dépenser ou déplacer vos fonds.',
    ],
  },
  {
    icon: Lock,
    title: 'Vérification indépendante',
    points: [
      'Chaque transfert est vérifié côté serveur : réseau, contrat USDT, destinataire, montant.',
      'Un paiement n’est « confirmé » qu’une fois le bloc devenu irréversible.',
      'Protection contre le rejeu et le double traitement (contraintes d’unicité, idempotence).',
    ],
  },
  {
    icon: KeyRound,
    title: 'Comptes et accès',
    points: [
      'Authentification à deux facteurs (2FA) disponible, obligatoire pour le personnel.',
      'Contrôle d’accès sur chaque ressource : un commerçant ne voit que ses données.',
      'Clés API hachées, affichées une seule fois, à permissions limitées et révocables.',
    ],
  },
  {
    icon: ScrollText,
    title: 'Intégrité et traçabilité',
    points: [
      'Opérations comptables dans des transactions SQL, montants en entiers (pas de flottant).',
      'Journal d’audit des actions sensibles et rapprochement périodique.',
      'Secrets hors du code, journaux sans données sensibles, CORS et CSP stricts.',
    ],
  },
]

export function SecurityPage() {
  return (
    <PublicPage
      eyebrow="Sécurité"
      title="La sécurité intégrée dès la conception."
      muted={['dès', 'la', 'conception.']}
      lead="Voici les mesures réellement mises en place — et, en toute transparence, ce qui reste à faire avant un usage commercial."
      actions={
        <>
          <Link to="/register" className="ks-sbtn ks-sbtn--dark">Créer un compte</Link>
          <Link to="/contact" className="ks-sbtn ks-sbtn--light">Signaler un problème de sécurité</Link>
        </>
      }
    >
      <Section eyebrow="Nos principes" title="Quatre garanties sur chaque paiement">
        <div className="ks-fgrid">
          {PILLARS.map(({ icon: Icon, title, points }, i) => (
            <FeatureCard key={title} delay={(i % 2) * 0.1} icon={<Icon size={16} />} title={title}>
              <Checks items={points} />
            </FeatureCard>
          ))}
        </div>
      </Section>

      <Note tone="warn" title="Ce que nous ne prétendons pas" icon={<TriangleAlert size={16} />}>
        Kassa est un produit en développement. Nous ne revendiquons aucune certification ni audit de sécurité externe, et
        l&apos;architecture non custodiale ne dispense pas Kassa de ses obligations réglementaires. Une revue de sécurité
        indépendante et une analyse de conformité seront menées avant toute mise en production commerciale.
      </Note>
    </PublicPage>
  )
}
