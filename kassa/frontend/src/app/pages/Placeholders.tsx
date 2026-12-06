import { Link, useParams } from 'react-router'
import { Construction } from 'lucide-react'
import { Card, EmptyState, PageHeader, buttonClass } from '@/design-system'

const IN_PROGRESS = 'Cet écran sera relié aux données réelles du serveur dans un prochain lot. Aucune donnée n\'est affichée d\'ici là.'

/** Écran applicatif pas encore branché sur l'API : jamais de chiffres inventés. */
export function UnderConstructionPage({ title, description, crumb }: { title: string; description?: string; crumb?: string }) {
  return (
    <>
      <PageHeader title={title} crumb={crumb} description={description} />
      <Card>
        <EmptyState icon={<Construction size={22} />} title="Écran en construction" description={IN_PROGRESS} />
      </Card>
    </>
  )
}

/** Page publique dont le contenu reste à rédiger (et, pour les pages juridiques, à faire valider). */
export function PublicPlaceholderPage({ title, legal = false }: { title: string; legal?: boolean }) {
  return (
    <section className="ks-section" style={{ maxWidth: 960, margin: '0 auto' }}>
      <h1 className="ks-h1" style={{ marginBottom: 24 }}>
        {title}
      </h1>
      <Card>
        <EmptyState
          icon={<Construction size={22} />}
          title="Page en cours de rédaction"
          description={
            legal
              ? 'Ce document juridique est en préparation. Sa version définitive devra être validée avant toute mise en production commerciale.'
              : 'Le contenu de cette page est en cours de rédaction.'
          }
          action={
            <Link to="/" className={buttonClass({ variant: 'secondary' })}>
              Retour à l'accueil
            </Link>
          }
        />
      </Card>
    </section>
  )
}

export function AuthPlaceholderPage({ title }: { title: string }) {
  return (
    <div className="ks-stack" style={{ gap: 18 }}>
      <h1 className="ks-h1">{title}</h1>
      <EmptyState
        icon={<Construction size={22} />}
        title="Formulaire en construction"
        description="L'authentification sera disponible lorsque l'API correspondante sera branchée."
      />
    </div>
  )
}

export function PayPage() {
  const { reference } = useParams()
  return (
    <div className="ks-pay__body">
      <div className="ks-small ks-muted">
        Référence <span className="ks-mono">{reference}</span>
      </div>
      <EmptyState
        icon={<Construction size={22} />}
        title="Page de paiement en construction"
        description="N'envoyez aucun fonds depuis cette page : elle n'affiche encore aucune instruction de paiement."
      />
    </div>
  )
}

export function NotFoundPage() {
  return (
    <section className="ks-phero ks-phero--center" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
      <div className="ks-wrap">
        <div className="ks-head">
          <p className="ks-t-num" style={{ fontSize: 'clamp(96px, 18vw, 200px)', lineHeight: 1, color: 'var(--ink)' }}>404</p>
          <h1 className="ks-t-h2">Page introuvable</h1>
          <p className="ks-t-lead">L&apos;adresse demandée n&apos;existe pas ou a été déplacée.</p>
          <div className="ks-phero__actions" style={{ justifyContent: 'center' }}>
            <Link to="/" className="ks-sbtn ks-sbtn--dark">Retour à l&apos;accueil</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
