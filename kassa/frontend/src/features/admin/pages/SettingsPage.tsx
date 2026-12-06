import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Badge, Button, Callout, Card, CardBody, CardHeader, Field, Input, PageHeader, Textarea, useToast } from '@/design-system'
import { api } from '@/lib/api'
import { useAdminMutation, useFinanceSummary } from '../api'
import { errorMessage, PERM, usePermissions } from '../lib'

/** Format Base58 d'une adresse TRON ; la somme de contrôle est vérifiée par le serveur. */
const TRON_FORMAT = /^T[1-9A-HJ-NP-Za-km-z]{33}$/

const schema = z
  .object({
    address: z.string().trim().regex(TRON_FORMAT, 'Adresse TRON invalide : 34 caractères commençant par « T ».'),
    address_confirmation: z.string().trim(),
    reason: z.string().trim().min(5, 'Motif obligatoire (5 caractères minimum).'),
  })
  .refine((v) => v.address === v.address_confirmation, {
    path: ['address_confirmation'],
    message: 'Les deux saisies ne sont pas identiques.',
  })
type Values = z.infer<typeof schema>

function AddressForm({
  title,
  description,
  endpoint,
  sendConfirmation,
  status,
}: {
  title: string
  description: string
  endpoint: string
  /** L'endpoint de vérification exige address_confirmation ; celui des commissions ne l'accepte pas. */
  sendConfirmation: boolean
  status: 'configured' | 'missing' | 'unknown'
}) {
  const toast = useToast()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { address: '', address_confirmation: '', reason: '' } })
  const save = useAdminMutation(
    (v: Values) =>
      api(endpoint, {
        method: 'PUT',
        body: sendConfirmation ? v : { address: v.address, reason: v.reason },
      }),
    [['admin', 'finance'], ['admin', 'overview']],
  )
  const errors = form.formState.errors

  return (
    <Card>
      <CardHeader
        title={title}
        level={3}
        actions={
          status === 'configured' ? (
            <Badge tone="success">Configurée</Badge>
          ) : status === 'missing' ? (
            <Badge tone="danger">Non configurée</Badge>
          ) : (
            <Badge tone="neutral">État non communiqué</Badge>
          )
        }
      />
      <CardBody>
        <form
          className="ks-stack"
          noValidate
          onSubmit={form.handleSubmit(async (v) => {
            try {
              await save.mutateAsync(v)
              toast.show({ tone: 'success', title: 'Adresse enregistrée', description: 'La modification est inscrite au journal d’audit.' })
              form.reset()
            } catch (error) {
              toast.show({ tone: 'danger', title: 'Adresse refusée', description: errorMessage(error) })
            }
          })}
        >
          <p className="ks-small ks-muted" style={{ margin: 0 }}>
            {description}
          </p>
          <Field label="Adresse TRON" error={errors.address?.message}>
            <Input mono autoComplete="off" spellCheck={false} {...form.register('address')} />
          </Field>
          <Field label="Confirmer l'adresse" help="Saisissez-la une seconde fois, sans copier-coller depuis le champ ci-dessus." error={errors.address_confirmation?.message}>
            <Input mono autoComplete="off" spellCheck={false} {...form.register('address_confirmation')} />
          </Field>
          <Field label="Motif (obligatoire)" error={errors.reason?.message}>
            <Textarea {...form.register('reason')} />
          </Field>
          <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
            <Button type="submit" variant="danger" loading={form.formState.isSubmitting}>
              Enregistrer l'adresse
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

export function SettingsPage() {
  const { can } = usePermissions()
  const summary = useFinanceSummary()
  const feeStatus = summary.data ? (summary.data.fee_collection_address_configured ? 'configured' : 'missing') : 'unknown'

  return (
    <>
      <PageHeader crumb="Administration" title="Configuration" description="Adresses de réception de Kassa." />
      <Callout tone="danger" title="Vérifiez chaque caractère">
        Une adresse erronée détournerait définitivement des fonds : les transferts sur la blockchain sont irréversibles. Utilisez uniquement
        une adresse contrôlée par Kassa, vérifiée à partir de son portefeuille d'origine. Kassa ne génère et n'invente aucune adresse.
      </Callout>
      {can(PERM.manageSettings) ? (
        <div className="ks-grid ks-grid--2">
          <AddressForm
            title="Réception des commissions"
            description="Adresse USDT TRC-20 sur laquelle les commerçants règlent leurs factures de commissions."
            endpoint="/api/admin/settings/fee-collection-address"
            sendConfirmation={false}
            status={feeStatus}
          />
          <AddressForm
            title="Vérification des adresses commerçants"
            description="Adresse qui reçoit les micro-transferts de TRX servant à prouver qu'un commerçant contrôle son adresse."
            endpoint="/api/admin/settings/wallet-verification-address"
            sendConfirmation
            status="unknown"
          />
        </div>
      ) : (
        <Card>
          <CardBody>
            <p className="ks-muted" style={{ margin: 0 }}>
              Votre rôle ne permet pas de modifier les adresses de la plateforme.
            </p>
          </CardBody>
        </Card>
      )}
    </>
  )
}
