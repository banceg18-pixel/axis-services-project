import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Webhook } from 'lucide-react'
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
  Tabs,
  tabPanelProps,
  useToast,
  type Column,
} from '@/design-system'
import { ApiError, getMode } from '@/lib/api'
import { formatDateTime } from '@/features/billing/format'
import { TableSection } from '@/features/billing/TableSection'
import {
  useCreateWebhookEndpoint,
  useDeleteWebhookEndpoint,
  useEnableWebhookEndpoint,
  useRetryDelivery,
  useRotateWebhookSecret,
  useTestWebhookEndpoint,
  useWebhookDeliveries,
  useWebhookEndpoints,
} from './api'
import { SecretReveal } from './SecretReveal'
import { WEBHOOK_EVENTS, type WebhookDelivery, type WebhookEndpoint } from './types'

const SECRET_NOTICE =
  'Conservez ce secret : il sert à vérifier la signature des webhooks et ne sera plus jamais affiché.'

const DELIVERY_STATUS: Record<WebhookDelivery['status'], { label: string; tone: 'success' | 'danger' | 'warning' }> = {
  delivered: { label: 'Livré', tone: 'success' },
  failed: { label: 'Échec', tone: 'danger' },
  pending: { label: 'En attente', tone: 'warning' },
}

export function WebhooksPage() {
  const endpoints = useWebhookEndpoints()
  const toast = useToast()
  const rotate = useRotateWebhookSecret()
  const enable = useEnableWebhookEndpoint()
  const test = useTestWebhookEndpoint()
  const remove = useDeleteWebhookEndpoint()
  const [creating, setCreating] = useState(false)
  const [secret, setSecret] = useState<{ title: string; value: string } | null>(null)
  const [deleting, setDeleting] = useState<WebhookEndpoint | null>(null)
  const [rotating, setRotating] = useState<WebhookEndpoint | null>(null)
  const [deliveriesFor, setDeliveriesFor] = useState<WebhookEndpoint | null>(null)

  const run = async (action: () => Promise<unknown>, success: string, failure: string) => {
    try {
      await action()
      toast.show({ tone: 'success', title: success })
    } catch (error) {
      toast.show({ tone: 'danger', title: failure, description: error instanceof Error ? error.message : undefined })
    }
  }

  const columns: Column<WebhookEndpoint>[] = [
    { key: 'url', header: 'URL', mono: true, cell: (e) => e.url },
    { key: 'events', header: 'Événements', hideOnMobile: true, cell: (e) => <span className="ks-small">{e.events.join(', ')}</span> },
    { key: 'mode', header: 'Mode', cell: (e) => <Badge tone={e.mode === 'live' ? 'brand' : 'neutral'}>{e.mode === 'live' ? 'Production' : 'Test'}</Badge> },
    {
      key: 'status',
      header: 'Statut',
      cell: (e) => (
        <div className="ks-stack" style={{ gap: 4 }}>
          <Badge tone={e.status === 'active' ? 'success' : 'danger'}>{e.status === 'active' ? 'Actif' : 'Désactivé'}</Badge>
          {e.consecutive_failures > 0 ? <span className="ks-small ks-muted">{e.consecutive_failures} échec(s) consécutif(s)</span> : null}
        </div>
      ),
    },
    {
      key: 'actions',
      header: <span className="ks-sr-only">Actions</span>,
      align: 'right',
      cell: (e) => (
        <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" onClick={() => setDeliveriesFor(e)}>
            Livraisons
          </Button>
          {e.status === 'active' ? (
            <Button size="sm" variant="secondary" onClick={() => void run(() => test.mutateAsync(e.id), 'Événement de test envoyé', 'Envoi impossible')}>
              Envoyer un test
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => void run(() => enable.mutateAsync(e.id), 'Point de terminaison réactivé', 'Réactivation impossible')}>
              Réactiver
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setRotating(e)}>
            Nouveau secret
          </Button>
          <Button size="sm" variant="danger" onClick={() => setDeleting(e)}>
            Supprimer
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Webhooks"
        description="Recevez sur votre serveur les changements de statut des paiements et des factures, signés par Kassa."
        action={
          <Button variant="primary" onClick={() => setCreating(true)}>
            Ajouter un point de terminaison
          </Button>
        }
      />

      {secret ? (
        <Card>
          <CardHeader title={secret.title} actions={<Button size="sm" variant="ghost" onClick={() => setSecret(null)}>J'ai copié le secret</Button>} />
          <CardBody>
            <SecretReveal title="Secret de signature" secret={secret.value} notice={SECRET_NOTICE} />
          </CardBody>
        </Card>
      ) : null}

      <TableSection title="Points de terminaison">
          {endpoints.isError ? (
            <ErrorState description={endpoints.error.message} onRetry={() => void endpoints.refetch()} />
          ) : (
            <DataTable
              caption="Points de terminaison des webhooks"
              columns={columns}
              rows={endpoints.data}
              getRowId={(e) => e.id}
              loading={endpoints.isPending}
              empty={
                <EmptyState
                  icon={<Webhook size={22} />}
                  title="Aucun point de terminaison"
                  description="Ajoutez l'URL de votre serveur pour être notifié des paiements confirmés."
                />
              }
            />
          )}
      </TableSection>

      <SignatureGuide />

      <CreateEndpointDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(value, url) => {
          setCreating(false)
          setSecret({ title: `Point de terminaison ajouté : ${url}`, value })
        }}
      />

      <ConfirmDialog
        open={rotating !== null}
        onClose={() => setRotating(null)}
        title="Générer un nouveau secret ?"
        description="Pendant la transition, Kassa signe avec l'ancien et le nouveau secret. Mettez à jour votre serveur avec le nouveau secret."
        confirmLabel="Générer"
        onConfirm={async () => {
          if (!rotating) return
          try {
            const result = await rotate.mutateAsync(rotating.id)
            setSecret({ title: `Nouveau secret pour ${rotating.url}`, value: result.secret })
            setRotating(null)
          } catch (error) {
            toast.show({ tone: 'danger', title: 'Rotation impossible', description: error instanceof Error ? error.message : undefined })
          }
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Supprimer ce point de terminaison ?"
        description={`Kassa n'enverra plus d'événements à ${deleting?.url ?? ''}.`}
        confirmLabel="Supprimer"
        tone="danger"
        onConfirm={async () => {
          if (!deleting) return
          await run(() => remove.mutateAsync(deleting.id), 'Point de terminaison supprimé', 'Suppression impossible')
          setDeleting(null)
        }}
      />

      <DetailDrawer open={deliveriesFor !== null} onClose={() => setDeliveriesFor(null)} title={`Livraisons · ${deliveriesFor?.url ?? ''}`}>
        {deliveriesFor ? <Deliveries endpointId={deliveriesFor.id} /> : null}
      </DetailDrawer>
    </>
  )
}

function Deliveries({ endpointId }: { endpointId: string }) {
  const deliveries = useWebhookDeliveries(endpointId)
  const retry = useRetryDelivery()
  const toast = useToast()

  if (deliveries.isError) return <ErrorState description={deliveries.error.message} onRetry={() => void deliveries.refetch()} />
  if (deliveries.isPending) return <p className="ks-muted">Chargement…</p>
  if (deliveries.data.length === 0) {
    return <EmptyState title="Aucune livraison" description="Les événements envoyés à ce point de terminaison apparaîtront ici." />
  }

  return (
    <ul className="ks-stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {deliveries.data.map((d) => {
        const status = DELIVERY_STATUS[d.status]
        return (
          <li key={d.id} className="ks-card" style={{ padding: 12 }}>
            <div className="ks-row" style={{ justifyContent: 'space-between' }}>
              <span className="ks-mono">{d.event_type}</span>
              <Badge tone={status?.tone ?? 'neutral'}>{status?.label ?? d.status}</Badge>
            </div>
            <div className="ks-small ks-muted">
              Tentative {d.attempt} · {formatDateTime(d.created_at)}
              {d.response_status !== null ? ` · HTTP ${d.response_status}` : ''}
            </div>
            {d.response_excerpt ? (
              <pre className="ks-small ks-mono" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '6px 0 0' }}>
                {d.response_excerpt}
              </pre>
            ) : null}
            {d.status === 'pending' && d.next_attempt_at ? (
              <div className="ks-small ks-muted">Prochain essai : {formatDateTime(d.next_attempt_at)}</div>
            ) : null}
            {d.status !== 'delivered' ? (
              <Button
                size="sm"
                variant="secondary"
                style={{ marginTop: 8 }}
                loading={retry.isPending && retry.variables === d.id}
                onClick={async () => {
                  try {
                    await retry.mutateAsync(d.id)
                    toast.show({ tone: 'success', title: 'Nouvel envoi programmé' })
                  } catch (error) {
                    toast.show({ tone: 'danger', title: 'Renvoi impossible', description: error instanceof Error ? error.message : undefined })
                  }
                }}
              >
                Renvoyer
              </Button>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

const createSchema = z.object({
  url: z.string().trim().url('Saisissez une URL complète, par exemple https://exemple.fr/kassa/webhooks.'),
  events: z.array(z.string()).min(1, 'Choisissez au moins un événement.'),
})

type CreateValues = z.infer<typeof createSchema>

function CreateEndpointDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (secret: string, url: string) => void }) {
  const create = useCreateWebhookEndpoint()
  const mode = getMode()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { url: '', events: ['payment.confirmed', 'payment.underpaid', 'payment.overpaid', 'payment.expired'] },
  })

  const close = () => {
    reset()
    onClose()
  }

  const submit = handleSubmit(async (values) => {
    try {
      const result = await create.mutateAsync({ url: values.url, events: values.events, mode })
      reset()
      onCreated(result.secret, values.url)
    } catch (error) {
      const message =
        error instanceof ApiError
          ? (error.firstFieldError('url') ?? error.firstFieldError('events') ?? error.message)
          : 'Création impossible.'
      setError('url', { message })
    }
  })

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Ajouter un point de terminaison"
      description={`Mode ${mode === 'live' ? 'production' : 'test'} : seuls les événements de ce mode y seront envoyés.`}
      actions={
        <>
          <Button variant="ghost" onClick={close}>
            Annuler
          </Button>
          <Button variant="primary" type="submit" form="create-webhook" loading={create.isPending}>
            Ajouter
          </Button>
        </>
      }
    >
      <form id="create-webhook" className="ks-stack" onSubmit={(e) => void submit(e)} noValidate>
        <Field label="URL" error={errors.url?.message} help={mode === 'live' ? 'HTTPS obligatoire en production.' : undefined}>
          <Input mono type="url" placeholder="https://exemple.fr/kassa/webhooks" invalid={Boolean(errors.url)} {...register('url')} />
        </Field>
        <fieldset className="ks-stack" style={{ border: 0, padding: 0, margin: 0, gap: 8 }}>
          <legend className="ks-label ks-muted" style={{ marginBottom: 8 }}>
            Événements
          </legend>
          {WEBHOOK_EVENTS.map((event) => (
            <Checkbox key={event.value} value={event.value} label={`${event.label} (${event.value})`} {...register('events')} />
          ))}
          {errors.events?.message ? <span className="ks-error">{errors.events.message}</span> : null}
        </fieldset>
      </form>
    </Dialog>
  )
}

type Lang = 'node' | 'php'

const NODE_EXAMPLE = `import crypto from 'node:crypto'

// Utilisez le corps BRUT de la requête (avant tout JSON.parse).
export function verifyKassaSignature(rawBody, header, secret, toleranceSeconds = 300) {
  const parts = header.split(',').map((p) => p.trim().split('='))
  const timestamp = Number(parts.find(([k]) => k === 't')?.[1])
  const signatures = parts.filter(([k]) => k === 'v1').map(([, v]) => v)
  if (!timestamp || signatures.length === 0) return false
  if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) return false // rejeu

  const expected = crypto.createHmac('sha256', secret).update(\`\${timestamp}.\${rawBody}\`).digest('hex')
  return signatures.some((s) =>
    s.length === expected.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected)))
}`

const PHP_EXAMPLE = `<?php
// $payload = file_get_contents('php://input'); $header = $_SERVER['HTTP_KASSA_SIGNATURE'];
function verifyKassaSignature(string $payload, string $header, string $secret, int $tolerance = 300): bool
{
    $timestamp = null; $signatures = [];
    foreach (explode(',', $header) as $part) {
        [$key, $value] = array_pad(explode('=', trim($part), 2), 2, '');
        if ($key === 't' && ctype_digit($value)) { $timestamp = (int) $value; }
        elseif ($key === 'v1' && $value !== '') { $signatures[] = $value; }
    }
    if ($timestamp === null || $signatures === []) { return false; }
    if (abs(time() - $timestamp) > $tolerance) { return false; } // rejeu

    $expected = hash_hmac('sha256', $timestamp.'.'.$payload, $secret);
    foreach ($signatures as $signature) {
        if (hash_equals($expected, $signature)) { return true; }
    }
    return false;
}`

function SignatureGuide() {
  const [lang, setLang] = useState<Lang>('node')
  return (
    <Card>
      <CardHeader title="Vérifier la signature" />
      <CardBody className="ks-stack">
        <p className="ks-muted" style={{ margin: 0 }}>
          Chaque envoi contient les en-têtes <span className="ks-mono">Kassa-Event-Id</span>, <span className="ks-mono">Kassa-Timestamp</span> et{' '}
          <span className="ks-mono">Kassa-Signature: t=…,v1=…</span>. Recalculez le HMAC-SHA256 de « horodatage.corps » avec votre secret, comparez en
          temps constant, refusez un horodatage de plus de 5 minutes, puis ignorez un <span className="ks-mono">Kassa-Event-Id</span> déjà traité.
        </p>
        <Tabs
          label="Langage de l'exemple"
          idPrefix="webhook-signature"
          items={[
            { value: 'node', label: 'Node.js' },
            { value: 'php', label: 'PHP' },
          ]}
          value={lang}
          onChange={setLang}
        />
        <div {...tabPanelProps('webhook-signature', lang)}>
          <CodeBlock>{lang === 'node' ? NODE_EXAMPLE : PHP_EXAMPLE}</CodeBlock>
        </div>
      </CardBody>
    </Card>
  )
}
