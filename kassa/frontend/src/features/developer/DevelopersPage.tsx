import { useState } from 'react'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { KeyRound } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  CodeBlock,
  ConfirmDialog,
  DataTable,
  DetailDrawer,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  Select,
  useToast,
  type Column,
} from '@/design-system'
import { ApiError, getMode } from '@/lib/api'
import { formatDateTime } from '@/features/billing/format'
import { TableSection } from '@/features/billing/TableSection'
import { useApiKeyLogs, useApiKeys, useCreateApiKey, useRevokeApiKey, useRollApiKey } from './api'
import { SecretReveal } from './SecretReveal'
import { API_SCOPES, type ApiKey } from './types'

const KEY_NOTICE = 'Copiez cette clé maintenant et conservez-la en lieu sûr : elle ne sera plus jamais affichée.'

const STATUS_LABEL: Record<ApiKey['status'], { label: string; tone: 'success' | 'neutral' | 'danger' }> = {
  active: { label: 'Active', tone: 'success' },
  revoked: { label: 'Révoquée', tone: 'neutral' },
  expired: { label: 'Expirée', tone: 'danger' },
}

export function DevelopersPage() {
  const keys = useApiKeys()
  const toast = useToast()
  const revoke = useRevokeApiKey()
  const roll = useRollApiKey()
  const [creating, setCreating] = useState(false)
  const [revealed, setRevealed] = useState<{ title: string; secret: string } | null>(null)
  const [revoking, setRevoking] = useState<ApiKey | null>(null)
  const [rolling, setRolling] = useState<ApiKey | null>(null)
  const [rollImmediately, setRollImmediately] = useState(false)
  const [logsFor, setLogsFor] = useState<ApiKey | null>(null)

  const columns: Column<ApiKey>[] = [
    { key: 'name', header: 'Nom', cell: (k) => k.name },
    { key: 'mode', header: 'Mode', cell: (k) => <Badge tone={k.mode === 'live' ? 'brand' : 'neutral'}>{k.mode === 'live' ? 'Production' : 'Test'}</Badge> },
    { key: 'key', header: 'Clé', mono: true, cell: (k) => k.redacted_key },
    { key: 'scopes', header: 'Permissions', hideOnMobile: true, cell: (k) => <span className="ks-small">{k.scopes.join(', ')}</span> },
    { key: 'used', header: 'Dernière utilisation', hideOnMobile: true, cell: (k) => (k.last_used_at ? formatDateTime(k.last_used_at) : 'Jamais') },
    { key: 'status', header: 'Statut', cell: (k) => <Badge tone={STATUS_LABEL[k.status]?.tone ?? 'neutral'}>{STATUS_LABEL[k.status]?.label ?? k.status}</Badge> },
    {
      key: 'actions',
      header: <span className="ks-sr-only">Actions</span>,
      align: 'right',
      cell: (k) => (
        <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" onClick={() => setLogsFor(k)}>
            Journal
          </Button>
          {k.status === 'active' ? (
            <>
              <Button size="sm" variant="secondary" onClick={() => setRolling(k)}>
                Renouveler
              </Button>
              <Button size="sm" variant="danger" onClick={() => setRevoking(k)}>
                Révoquer
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Développeurs"
        description="Clés API pour intégrer les paiements Kassa à votre site ou application."
        action={
          <Button variant="primary" onClick={() => setCreating(true)}>
            Créer une clé API
          </Button>
        }
      />

      {revealed ? (
        <Card>
          <CardHeader title={revealed.title} actions={<Button size="sm" variant="ghost" onClick={() => setRevealed(null)}>J'ai copié la clé</Button>} />
          <CardBody>
            <SecretReveal title="Clé secrète" secret={revealed.secret} notice={KEY_NOTICE} />
          </CardBody>
        </Card>
      ) : null}

      <TableSection title="Clés API">
          {keys.isError ? (
            <ErrorState description={keys.error.message} onRetry={() => void keys.refetch()} />
          ) : (
            <DataTable
              caption="Clés API de votre compte"
              columns={columns}
              rows={keys.data}
              getRowId={(k) => k.id}
              loading={keys.isPending}
              empty={
                <EmptyState
                  icon={<KeyRound size={22} />}
                  title="Aucune clé API"
                  description="Créez une clé de test pour essayer l'API sans fonds réels."
                />
              }
            />
          )}
      </TableSection>

      <QuickStart />

      <CreateApiKeyDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(secret, name) => {
          setCreating(false)
          setRevealed({ title: `Clé « ${name} » créée`, secret })
        }}
      />

      <ConfirmDialog
        open={revoking !== null}
        onClose={() => setRevoking(null)}
        title="Révoquer cette clé API ?"
        description={`Les intégrations qui utilisent « ${revoking?.name ?? ''} » cesseront immédiatement de fonctionner. Cette action est définitive.`}
        confirmLabel="Révoquer la clé"
        tone="danger"
        onConfirm={async () => {
          if (!revoking) return
          try {
            await revoke.mutateAsync(revoking.id)
            toast.show({ tone: 'success', title: 'Clé révoquée' })
            setRevoking(null)
          } catch (error) {
            toast.show({ tone: 'danger', title: 'Révocation impossible', description: error instanceof Error ? error.message : undefined })
          }
        }}
      />

      <Dialog
        open={rolling !== null}
        onClose={() => {
          setRolling(null)
          setRollImmediately(false)
        }}
        title="Renouveler cette clé API ?"
        description="Une nouvelle clé secrète est générée. Par défaut, l'ancienne reste valable 24 heures pour vous laisser le temps de la remplacer."
        actions={
          <>
            <Button variant="ghost" onClick={() => setRolling(null)}>
              Annuler
            </Button>
            <Button
              variant="primary"
              loading={roll.isPending}
              onClick={async () => {
                if (!rolling) return
                try {
                  const result = await roll.mutateAsync({ id: rolling.id, immediately: rollImmediately })
                  setRevealed({ title: `Nouvelle clé pour « ${rolling.name} »`, secret: result.secret })
                  setRolling(null)
                  setRollImmediately(false)
                } catch (error) {
                  toast.show({ tone: 'danger', title: 'Renouvellement impossible', description: error instanceof Error ? error.message : undefined })
                }
              }}
            >
              Renouveler
            </Button>
          </>
        }
      >
        <Checkbox
          label="Révoquer l'ancienne clé immédiatement (si elle a pu être compromise)"
          checked={rollImmediately}
          onChange={(e) => setRollImmediately(e.target.checked)}
        />
      </Dialog>

      <DetailDrawer open={logsFor !== null} onClose={() => setLogsFor(null)} title={`Journal · ${logsFor?.name ?? ''}`}>
        {logsFor ? <ApiKeyLogs id={logsFor.id} /> : null}
      </DetailDrawer>
    </>
  )
}

function ApiKeyLogs({ id }: { id: string }) {
  const logs = useApiKeyLogs(id)
  if (logs.isError) return <ErrorState description={logs.error.message} onRetry={() => void logs.refetch()} />
  return (
    <DataTable
      caption="100 dernières requêtes"
      columns={[
        { key: 'date', header: 'Date', cell: (l) => formatDateTime(l.created_at) },
        { key: 'request', header: 'Requête', mono: true, cell: (l) => `${l.method} ${l.path}` },
        {
          key: 'status',
          header: 'Statut',
          align: 'right',
          cell: (l) => <Badge tone={l.status < 400 ? 'success' : l.status < 500 ? 'warning' : 'danger'}>{String(l.status)}</Badge>,
        },
      ]}
      rows={logs.data}
      getRowId={(l) => l.id}
      loading={logs.isPending}
      empty={<EmptyState title="Aucune requête" description="Cette clé n'a encore jamais été utilisée." />}
    />
  )
}

const createSchema = z
  .object({
    name: z.string().trim().min(1, 'Donnez un nom à la clé.').max(100, '100 caractères maximum.'),
    mode: z.enum(['test', 'live']),
    scopes: z.array(z.string()).min(1, 'Choisissez au moins une permission.'),
    password: z.string().optional(),
  })
  .refine((v) => v.mode !== 'live' || (v.password ?? '').length > 0, {
    path: ['password'],
    message: 'Confirmez votre mot de passe pour créer une clé de production.',
  })

type CreateValues = z.infer<typeof createSchema>

function CreateApiKeyDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (secret: string, name: string) => void
}) {
  const create = useCreateApiKey()
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', mode: getMode(), scopes: ['payment_requests:read', 'payment_requests:write'], password: '' },
  })
  const mode = watch('mode')

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit(async (values) => {
    try {
      const result = await create.mutateAsync({
        name: values.name,
        mode: values.mode,
        scopes: values.scopes,
        ...(values.mode === 'live' ? { password: values.password } : {}),
      })
      reset()
      onCreated(result.secret, values.name)
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length) {
        for (const field of ['name', 'mode', 'scopes', 'password'] as const) {
          const message = error.firstFieldError(field)
          if (message) setError(field, { message })
        }
      } else {
        setError('name', { message: error instanceof Error ? error.message : 'Création impossible.' })
      }
    }
  })

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Créer une clé API"
      description="La clé secrète ne sera affichée qu'une seule fois, juste après sa création."
      actions={
        <>
          <Button variant="ghost" onClick={close}>
            Annuler
          </Button>
          <Button variant="primary" type="submit" form="create-api-key" loading={create.isPending}>
            Créer la clé
          </Button>
        </>
      }
    >
      <form id="create-api-key" className="ks-stack" onSubmit={(e) => void submit(e)} noValidate>
        <Field label="Nom" error={errors.name?.message} help="Par exemple : « Boutique en ligne »">
          <Input invalid={Boolean(errors.name)} {...register('name')} />
        </Field>
        <Field label="Mode" error={errors.mode?.message}>
          <Select {...register('mode')}>
            <option value="test">Test (aucun fonds réel)</option>
            <option value="live">Production</option>
          </Select>
        </Field>
        <fieldset className="ks-stack" style={{ border: 0, padding: 0, margin: 0, gap: 8 }}>
          <legend className="ks-label ks-muted" style={{ marginBottom: 8 }}>
            Permissions
          </legend>
          {API_SCOPES.map((scope) => (
            <Checkbox key={scope.value} value={scope.value} label={`${scope.label} (${scope.value})`} {...register('scopes')} />
          ))}
          {errors.scopes?.message ? <span className="ks-error">{errors.scopes.message}</span> : null}
        </fieldset>
        {mode === 'live' ? (
          <Field label="Mot de passe" error={errors.password?.message} help="Requis pour créer une clé de production.">
            <Input type="password" autoComplete="current-password" invalid={Boolean(errors.password)} {...register('password')} />
          </Field>
        ) : null}
      </form>
    </Dialog>
  )
}

function QuickStart() {
  const origin = typeof window === 'undefined' ? 'https://votre-domaine-kassa' : window.location.origin
  return (
    <Card>
      <CardHeader title="Démarrage rapide" />
      <CardBody className="ks-stack">
        <p className="ks-muted" style={{ margin: 0 }}>
          Créez une demande de paiement depuis votre serveur, puis redirigez votre client vers <span className="ks-mono">hosted_url</span>.
          L'en-tête <span className="ks-mono">Idempotency-Key</span> évite de créer deux demandes si la requête est rejouée.
        </p>
        <CodeBlock label="Créer une demande de paiement">{`curl -X POST ${origin}/api/v1/payment-requests \\
  -H "Authorization: Bearer $KASSA_API_KEY" \\
  -H "Idempotency-Key: commande-10482" \\
  -H "Content-Type: application/json" \\
  -d '{"amount": "25.00", "merchant_order_ref": "10482", "description": "Commande #10482"}'`}</CodeBlock>
        <p className="ks-small ks-muted" style={{ margin: 0 }}>
          Ne placez jamais une clé secrète dans le code d'une page web ou d'une application mobile : utilisez-la uniquement côté serveur.
          Consultez la <Link to="/developers">documentation développeur</Link> pour la référence complète.
        </p>
      </CardBody>
    </Card>
  )
}
