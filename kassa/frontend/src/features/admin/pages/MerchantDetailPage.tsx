import { useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  DataTable,
  KeyValueList,
  PageHeader,
  StatusBadge,
  type InvoiceStatus,
} from '@/design-system'
import { api } from '@/lib/api'
import { useAdminMutation, useMerchant } from '../api'
import { QueryState, ReasonDialog, StateBadge, Usdt } from '../components'
import { formatDate, formatDateTime, PERM, shortId, usePermissions } from '../lib'

const ROLE_LABELS: Record<string, string> = { owner: 'Propriétaire', admin: 'Administrateur', developer: 'Développeur', viewer: 'Lecture' }

export function MerchantDetailPage() {
  const { id = '' } = useParams()
  const { can } = usePermissions()
  const { data, isLoading, error, refetch } = useMerchant(id)
  const [dialog, setDialog] = useState<'suspend' | 'reactivate' | null>(null)
  const changeStatus = useAdminMutation(
    ({ action, reason }: { action: 'suspend' | 'reactivate'; reason: string }) =>
      api(`/api/admin/merchants/${encodeURIComponent(id)}/${action}`, { method: 'POST', body: { reason } }),
    [['admin', 'merchants'], ['admin', 'overview']],
  )

  const canManage = can(PERM.manageMerchants)

  return (
    <>
      <PageHeader
        crumb={<Link to="/admin/merchants">Commerçants</Link>}
        title={data?.name ?? 'Commerçant'}
        action={
          data && canManage ? (
            data.status === 'suspended' ? (
              <Button variant="primary" onClick={() => setDialog('reactivate')}>
                Réactiver
              </Button>
            ) : data.status === 'active' ? (
              <Button variant="danger" onClick={() => setDialog('suspend')}>
                Suspendre
              </Button>
            ) : null
          ) : null
        }
      />
      <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
        {data ? (
          <>
            {data.status === 'suspended' ? (
              <Callout tone="warning" title="Compte suspendu">
                {data.suspended_reason ?? 'Aucun motif enregistré.'} — depuis le {formatDateTime(data.suspended_at)}. Les données et les paiements
                déjà enregistrés sont conservés ; la création de nouvelles demandes en production est bloquée.
              </Callout>
            ) : null}

            <div className="ks-grid ks-grid--2">
              <Card>
                <CardHeader title="Compte" actions={<StateBadge status={data.status} />} />
                <CardBody>
                  <KeyValueList
                    items={[
                      { label: 'Identifiant', value: data.id, mono: true },
                      { label: 'Raison sociale', value: data.legal_name ?? '—' },
                      { label: 'Site web', value: data.website ?? '—' },
                      { label: 'Pays', value: data.country ?? '—' },
                      { label: 'E-mail de facturation', value: data.billing_email ?? '—' },
                      { label: 'Inscription', value: formatDateTime(data.created_at) },
                    ]}
                  />
                </CardBody>
              </Card>
              <Card>
                <CardHeader title="Membres" />
                <CardBody className="ks-stack" style={{ gap: 12 }}>
                  {data.members.map((m) => (
                    <div key={m.id} className="ks-row" style={{ justifyContent: 'space-between' }}>
                      <span>
                        <b>{m.name}</b>
                        <br />
                        <span className="ks-small ks-muted">{m.email}</span>
                      </span>
                      <span className="ks-row">
                        <span className="ks-small">{ROLE_LABELS[m.role] ?? m.role}</span>
                        {!m.email_verified ? <StateBadge status="unverified" /> : null}
                      </span>
                    </div>
                  ))}
                </CardBody>
              </Card>
            </div>

            <Card style={{ overflow: 'hidden' }}>
              <CardHeader title="Adresses de réception" />
              <DataTable
                caption="Adresses TRON du commerçant"
                rows={data.wallet_addresses}
                getRowId={(w) => w.id}
                empty="Aucune adresse enregistrée."
                columns={[
                  { key: 'label', header: 'Nom', cell: (w) => (w.is_primary ? <b>{w.label} (principale)</b> : w.label) },
                  { key: 'address', header: 'Adresse', mono: true, cell: (w) => w.address },
                  { key: 'state', header: 'Vérification', cell: (w) => <StateBadge status={w.verification_status} /> },
                  { key: 'archived', header: 'Archivée', hideOnMobile: true, cell: (w) => formatDate(w.archived_at) },
                ]}
              />
            </Card>

            <Card style={{ overflow: 'hidden' }}>
              <CardHeader title="Activité de paiement" />
              <DataTable
                caption="Demandes de paiement par mode et statut"
                rows={data.payment_activity}
                getRowId={(a) => `${a.mode}-${a.status}`}
                empty="Aucune demande de paiement."
                columns={[
                  { key: 'mode', header: 'Mode', cell: (a) => (a.mode === 'live' ? 'Production' : 'Test') },
                  { key: 'status', header: 'Statut', cell: (a) => <StatusBadge kind="payment" status={a.status as never} /> },
                  { key: 'count', header: 'Nombre', align: 'right', cell: (a) => a.count },
                  { key: 'received', header: 'Reçu', align: 'right', cell: (a) => <Usdt value={a.received} /> },
                ]}
              />
            </Card>

            <div className="ks-grid ks-grid--2">
              <Card style={{ overflow: 'hidden' }}>
                <CardHeader title="Factures" />
                <DataTable
                  caption="Factures de commissions"
                  rows={data.invoices}
                  getRowId={(i) => i.id}
                  empty="Aucune facture."
                  columns={[
                    { key: 'number', header: 'Numéro', mono: true, cell: (i) => i.number },
                    { key: 'status', header: 'Statut', cell: (i) => <StatusBadge kind="invoice" status={i.status as InvoiceStatus} /> },
                    { key: 'total', header: 'Total', align: 'right', cell: (i) => <Usdt value={i.total} /> },
                    { key: 'paid', header: 'Réglé', align: 'right', hideOnMobile: true, cell: (i) => <Usdt value={i.amount_paid} /> },
                  ]}
                />
              </Card>
              <Card style={{ overflow: 'hidden' }}>
                <CardHeader title="Règlements" />
                <DataTable
                  caption="Règlements de commissions"
                  rows={data.settlements}
                  getRowId={(s) => s.id}
                  empty="Aucun règlement."
                  columns={[
                    { key: 'hash', header: 'Transaction', mono: true, cell: (s) => shortId(s.tx_hash) },
                    { key: 'status', header: 'Statut', cell: (s) => <StateBadge status={s.status} /> },
                    { key: 'amount', header: 'Montant', align: 'right', cell: (s) => <Usdt value={s.amount} /> },
                  ]}
                />
              </Card>
            </div>

            <Card style={{ overflow: 'hidden' }}>
              <CardHeader title="Historique des actions" actions={<Link to={`/admin/audit?business_id=${data.id}`}>Journal complet</Link>} />
              <DataTable
                caption="Dernières actions enregistrées pour ce commerçant"
                rows={data.audit}
                getRowId={(a) => a.id}
                empty="Aucune action enregistrée."
                columns={[
                  { key: 'date', header: 'Date', cell: (a) => formatDateTime(a.created_at) },
                  { key: 'action', header: 'Action', mono: true, cell: (a) => a.action },
                  { key: 'actor', header: 'Acteur', hideOnMobile: true, cell: (a) => a.actor_type },
                  { key: 'reason', header: 'Motif', cell: (a) => a.reason ?? '—' },
                ]}
              />
            </Card>
          </>
        ) : null}
      </QueryState>

      <ReasonDialog
        open={dialog === 'suspend'}
        onClose={() => setDialog(null)}
        title="Suspendre ce commerçant ?"
        description="La suspension bloque la création de nouvelles demandes en production. Aucune donnée ni aucun paiement n'est supprimé."
        confirmLabel="Suspendre"
        tone="danger"
        successMessage="Commerçant suspendu"
        onConfirm={(reason) => changeStatus.mutateAsync({ action: 'suspend', reason })}
      />
      <ReasonDialog
        open={dialog === 'reactivate'}
        onClose={() => setDialog(null)}
        title="Réactiver ce commerçant ?"
        confirmLabel="Réactiver"
        successMessage="Commerçant réactivé"
        onConfirm={(reason) => changeStatus.mutateAsync({ action: 'reactivate', reason })}
      />
    </>
  )
}
