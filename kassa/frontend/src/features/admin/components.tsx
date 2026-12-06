import type { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import { Badge, Card, ConfirmDialog, EmptyState, ErrorState, Skeleton, useToast, type BadgeTone } from '@/design-system'
import { ApiError } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import type { HealthStatus, Money } from './api'
import { errorMessage } from './lib'

/** Montant USDT d'une réponse serveur (toujours à partir des unités entières). */
export function Usdt({ value, exact = false }: { value: Money | null | undefined; exact?: boolean }) {
  if (!value) return <span className="ks-muted">—</span>
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatUsdt(value.amount_units, { exact })}</span>
}

/** États de chargement / erreur d'une requête ; un 403 est présenté comme un refus d'accès. */
export function QueryState({
  isLoading,
  error,
  onRetry,
  children,
}: {
  isLoading: boolean
  error: unknown
  onRetry?: () => void
  children: ReactNode
}) {
  if (isLoading) {
    return (
      <Card>
        <div className="ks-stack" style={{ padding: 24 }} aria-busy="true" aria-label="Chargement">
          <Skeleton height={20} width="40%" />
          <Skeleton height={16} />
          <Skeleton height={16} width="80%" />
        </div>
      </Card>
    )
  }
  if (error) {
    if (error instanceof ApiError && error.status === 403) {
      return (
        <Card>
          <EmptyState
            icon={<ShieldAlert size={22} />}
            title="Accès refusé"
            description={`${error.message} Votre rôle ne permet pas d'afficher cet écran.`}
          />
        </Card>
      )
    }
    return (
      <Card>
        <ErrorState description={errorMessage(error)} onRetry={onRetry} />
      </Card>
    )
  }
  return <>{children}</>
}

const HEALTH: Record<string, { label: string; tone: BadgeTone }> = {
  ok: { label: 'Opérationnel', tone: 'success' },
  degraded: { label: 'Dégradé', tone: 'warning' },
  down: { label: 'Hors service', tone: 'danger' },
  unknown: { label: 'Inconnu', tone: 'neutral' },
  not_configured: { label: 'Non configuré', tone: 'danger' },
}

export function HealthBadge({ status }: { status: HealthStatus | string }) {
  const entry = HEALTH[status] ?? { label: status, tone: 'neutral' as const }
  return <Badge tone={entry.tone}>{entry.label}</Badge>
}

const GENERIC_STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  active: { label: 'Actif', tone: 'success' },
  suspended: { label: 'Suspendu', tone: 'danger' },
  closed: { label: 'Fermé', tone: 'neutral' },
  submitted: { label: 'Soumis', tone: 'neutral' },
  verifying: { label: 'Vérification…', tone: 'brand' },
  confirmed: { label: 'Confirmé', tone: 'success' },
  rejected: { label: 'Rejeté', tone: 'danger' },
  review_required: { label: 'Vérification manuelle', tone: 'danger' },
  open: { label: 'Ouvert', tone: 'warning' },
  resolved: { label: 'Résolu', tone: 'success' },
  dismissed: { label: 'Classé', tone: 'neutral' },
  verified: { label: 'Vérifiée', tone: 'success' },
  unverified: { label: 'Non vérifiée', tone: 'neutral' },
  pending: { label: 'En cours', tone: 'warning' },
  failed: { label: 'Échec', tone: 'danger' },
}

/** Statut de commerçant, règlement, cas de rapprochement ou adresse. */
export function StateBadge({ status }: { status: string }) {
  const entry = GENERIC_STATUS[status] ?? { label: status, tone: 'neutral' as const }
  return <Badge tone={entry.tone}>{entry.label}</Badge>
}

/** Boîte de confirmation avec motif obligatoire, qui affiche l'erreur serveur sans fermer la boîte. */
export function ReasonDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  tone = 'primary',
  onConfirm,
  successMessage,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  confirmLabel: string
  tone?: 'primary' | 'danger'
  onConfirm: (reason: string) => Promise<unknown>
  successMessage: string
}) {
  const toast = useToast()
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      tone={tone}
      reasonLabel="Motif (obligatoire, 5 caractères minimum)"
      onConfirm={async (reason) => {
        try {
          await onConfirm(reason ?? '')
          toast.show({ tone: 'success', title: successMessage })
          onClose()
        } catch (error) {
          toast.show({ tone: 'danger', title: 'Action non effectuée', description: errorMessage(error) })
        }
      }}
    />
  )
}

/** Valeur JSON lisible (avant/après du journal d'audit). */
export function JsonView({ value }: { value: unknown }) {
  if (value === null || value === undefined) return <span className="ks-muted">—</span>
  return (
    <pre
      className="ks-mono"
      style={{
        margin: 0,
        padding: 12,
        borderRadius: 'var(--radius-md)',
        background: 'var(--surface-200)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        maxHeight: 280,
        overflow: 'auto',
      }}
    >
      {JSON.stringify(value, null, 2)}
    </pre>
  )
}
