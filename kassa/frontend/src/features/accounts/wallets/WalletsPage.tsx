import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import {
  Badge,
  Button,
  Callout,
  Card,
  ConfirmDialog,
  DataTable,
  DetailDrawer,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  KeyValueList,
  PageHeader,
  Skeleton,
  StatusBadge,
  useToast,
  type BadgeTone,
  type Column,
  type PaymentStatus,
} from '@/design-system'
import { formatUsdt } from '@/lib/money'
import { errorMessage } from '../forms'
import {
  formatDateTime,
  useArchiveWallet,
  useMakePrimary,
  useRenameWallet,
  useWalletHistory,
  useWallets,
  type WalletAddress,
} from '../api'
import { AddWalletForm } from './AddWalletForm'
import { WalletVerification } from './WalletVerification'

const VERIFICATION: Record<WalletAddress['verification']['status'], { label: string; tone: BadgeTone }> = {
  unverified: { label: 'Non vérifiée', tone: 'neutral' },
  pending: { label: 'Vérification en cours', tone: 'warning' },
  verified: { label: 'Vérifiée', tone: 'success' },
  failed: { label: 'Vérification échouée', tone: 'danger' },
}

export function VerificationBadge({ status }: { status: WalletAddress['verification']['status'] }) {
  const v = VERIFICATION[status] ?? { label: status, tone: 'neutral' as const }
  return <Badge tone={v.tone}>{v.label}</Badge>
}

/** « Utilisable en production à partir de » : délai de sécurité après un changement d'adresse principale. */
function usableFrom(wallet: WalletAddress): string {
  if (!wallet.usable_from) return wallet.verification.status === 'verified' ? 'Immédiatement' : 'Après vérification'
  return new Date(wallet.usable_from) <= new Date() ? 'Immédiatement' : formatDateTime(wallet.usable_from)
}

export function WalletsPage() {
  const wallets = useWallets()
  const [adding, setAdding] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = wallets.data?.find((w) => w.id === selectedId) ?? null

  const columns: Column<WalletAddress>[] = [
    { key: 'label', header: 'Nom', cell: (w) => <b>{w.label}</b> },
    { key: 'address', header: 'Adresse', mono: true, cell: (w) => w.address },
    {
      key: 'primary',
      header: 'Principale',
      cell: (w) => (w.is_primary ? <Badge tone="brand">Principale</Badge> : <span className="ks-muted">—</span>),
    },
    { key: 'verification', header: 'Vérification', cell: (w) => <VerificationBadge status={w.verification.status} /> },
    { key: 'usable', header: 'Utilisable en production', hideOnMobile: true, cell: usableFrom },
  ]

  return (
    <>
      <PageHeader
        title="Portefeuilles"
        description="Adresses TRON qui reçoivent les paiements USDT de vos clients."
        action={
          <Button icon={<Plus size={16} aria-hidden="true" />} onClick={() => setAdding(true)}>
            Ajouter une adresse
          </Button>
        }
      />
      <Callout tone="info" title="Kassa ne peut pas dépenser vos fonds">
        Seule l'adresse publique est enregistrée. Les paiements arrivent directement sur votre portefeuille.
      </Callout>
      {wallets.isError ? (
        <Card>
          <ErrorState description={errorMessage(wallets.error)} onRetry={() => void wallets.refetch()} />
        </Card>
      ) : (
        <DataTable
          caption="Adresses de réception"
          columns={columns}
          rows={wallets.data}
          loading={wallets.isLoading}
          getRowId={(w) => w.id}
          onRowClick={(w) => setSelectedId(w.id)}
          selectedId={selectedId ?? undefined}
          empty={
            <EmptyState
              icon={<Wallet size={22} />}
              title="Aucune adresse"
              description="Ajoutez l'adresse TRON qui recevra vos paiements, puis prouvez que vous la contrôlez."
              action={<Button onClick={() => setAdding(true)}>Ajouter une adresse</Button>}
            />
          }
        />
      )}
      <Dialog open={adding} onClose={() => setAdding(false)} title="Ajouter une adresse TRON">
        <AddWalletForm
          onCancel={() => setAdding(false)}
          onAdded={(wallet) => {
            setAdding(false)
            setSelectedId(wallet.id)
          }}
        />
      </Dialog>
      {selected ? <WalletDrawer wallet={selected} onClose={() => setSelectedId(null)} /> : null}
    </>
  )
}

function WalletDrawer({ wallet, onClose }: { wallet: WalletAddress; onClose: () => void }) {
  const toast = useToast()
  const history = useWalletHistory(wallet.id)
  const rename = useRenameWallet()
  const archive = useArchiveWallet()
  const [label, setLabel] = useState(wallet.label)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [primaryOpen, setPrimaryOpen] = useState(false)

  const saveLabel = async () => {
    try {
      await rename.mutateAsync({ id: wallet.id, label: label.trim() })
      toast.show({ tone: 'success', title: 'Nom enregistré' })
    } catch (e) {
      toast.show({ tone: 'danger', title: 'Enregistrement impossible', description: errorMessage(e) })
    }
  }

  return (
    <DetailDrawer
      open
      onClose={onClose}
      title={wallet.label}
      footer={
        <div className="ks-row" style={{ width: '100%' }}>
          {!wallet.is_primary ? (
            <Button variant="secondary" style={{ flex: 1 }} onClick={() => setPrimaryOpen(true)}>
              Définir comme principale
            </Button>
          ) : null}
          <Button variant="danger" style={{ flex: 1 }} onClick={() => setConfirmArchive(true)}>
            Archiver
          </Button>
        </div>
      }
    >
      <div className="ks-row">
        <VerificationBadge status={wallet.verification.status} />
        {wallet.is_primary ? <Badge tone="brand">Principale</Badge> : null}
      </div>
      <KeyValueList
        items={[
          { label: 'Adresse', value: wallet.address, mono: true },
          { label: 'Réseau', value: 'TRON (TRC-20)' },
          { label: 'Ajoutée le', value: formatDateTime(wallet.created_at) },
          { label: 'Utilisable en production', value: usableFrom(wallet) },
        ]}
      />
      <Field label="Nom">
        <Input value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <div className="ks-row" style={{ justifyContent: 'flex-end', marginTop: -6 }}>
        <Button size="sm" variant="secondary" onClick={saveLabel} loading={rename.isPending} disabled={!label.trim() || label === wallet.label}>
          Renommer
        </Button>
      </div>
      <div className="ks-label ks-muted">Vérification de contrôle</div>
      <WalletVerification wallet={wallet} />
      <div className="ks-label ks-muted">Historique d'utilisation</div>
      {history.isLoading ? (
        <Skeleton height={60} />
      ) : history.data ? (
        history.data.payment_requests_count === 0 ? (
          <p className="ks-small ks-muted" style={{ margin: 0 }}>
            Aucune demande de paiement n'a encore utilisé cette adresse.
          </p>
        ) : (
          <div className="ks-stack" style={{ gap: 8 }}>
            <span className="ks-small">
              {history.data.payment_requests_count} demande(s) · dernière le {formatDateTime(history.data.last_used_at)}
            </span>
            {history.data.recent.map((r) => (
              <div key={r.id} className="ks-row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                <span className="ks-mono ks-small">{r.reference}</span>
                <span className="ks-small">{formatUsdt(r.amount_requested_units)}</span>
                <StatusBadge kind="payment" status={r.status as PaymentStatus} />
              </div>
            ))}
          </div>
        )
      ) : (
        <p className="ks-small ks-muted">Historique indisponible.</p>
      )}
      <PrimaryDialog wallet={wallet} open={primaryOpen} onClose={() => setPrimaryOpen(false)} />
      <ConfirmDialog
        open={confirmArchive}
        onClose={() => setConfirmArchive(false)}
        title="Archiver cette adresse ?"
        description="Elle ne pourra plus recevoir de nouvelles demandes de paiement. L'historique est conservé. Impossible tant que des demandes sont en cours."
        confirmLabel="Archiver"
        tone="danger"
        onConfirm={async () => {
          try {
            await archive.mutateAsync(wallet.id)
            toast.show({ tone: 'success', title: 'Adresse archivée' })
            setConfirmArchive(false)
            onClose()
          } catch (e) {
            toast.show({ tone: 'danger', title: 'Archivage impossible', description: errorMessage(e) })
          }
        }}
      />
    </DetailDrawer>
  )
}

/** Changement d'adresse principale : ré-authentification par mot de passe (le serveur la vérifie). */
export function PrimaryDialog({ wallet, open, onClose }: { wallet: WalletAddress; open: boolean; onClose: () => void }) {
  const toast = useToast()
  const makePrimary = useMakePrimary()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    setPassword('')
    setError(null)
    onClose()
  }

  const confirm = async () => {
    setError(null)
    try {
      await makePrimary.mutateAsync({ id: wallet.id, password })
      toast.show({ tone: 'success', title: 'Adresse principale modifiée', description: 'Un e-mail de confirmation vous a été envoyé.' })
      close()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Définir comme adresse principale"
      description={`Les nouvelles demandes de paiement utiliseront ${wallet.address}.`}
      actions={
        <>
          <Button variant="ghost" onClick={close}>
            Annuler
          </Button>
          <Button onClick={confirm} loading={makePrimary.isPending} disabled={!password}>
            Confirmer
          </Button>
        </>
      }
    >
      <Callout tone="warning" title="Délai de sécurité de 24 heures">
        Si l'adresse est déjà vérifiée, elle ne sera utilisable en production qu'après un délai de sécurité. Un e-mail vous
        est envoyé : si vous n'êtes pas à l'origine de ce changement, sécurisez votre compte.
      </Callout>
      <Field label="Votre mot de passe" error={error ?? undefined}>
        <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
    </Dialog>
  )
}
