import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Wallet } from 'lucide-react'
import {
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  CopyField,
  DataTable,
  EmptyState,
  ErrorState,
  Field,
  Input,
  KeyValueList,
  NetworkChip,
  Skeleton,
  type Column,
} from '@/design-system'
import { ApiError } from '@/lib/api'
import { formatUsdt } from '@/lib/money'
import { useSettlementInstructions, useSettlements, useSubmitSettlement } from './api'
import { formatDateTime, SETTLEMENT_STATUS, shortHash } from './format'
import { TableSection } from './TableSection'
import type { Settlement } from './types'

const schema = z.object({
  tx_hash: z
    .string()
    .trim()
    .min(8, 'Collez le hash complet de la transaction.')
    .max(80, 'Le hash de transaction est trop long.')
    .regex(/^[A-Za-z0-9_]+$/, 'Le hash ne doit contenir que des lettres et des chiffres.'),
})

type FormValues = z.infer<typeof schema>

/** Instructions de règlement des commissions + soumission d'un hash de transaction pour vérification. */
export function SettlementInstructionsCard() {
  const instructions = useSettlementInstructions()

  return (
    <Card>
      <CardHeader title="Régler vos commissions" />
      <CardBody className="ks-stack">
        {instructions.isPending ? (
          <Skeleton height={120} />
        ) : instructions.isError ? (
          <ErrorState description={instructions.error.message} onRetry={() => void instructions.refetch()} />
        ) : !instructions.data.configured || !instructions.data.address ? (
          <Callout tone="info" title="Instructions de règlement pas encore disponibles">
            L'adresse de réception des commissions de Kassa n'a pas encore été configurée par l'équipe Kassa. N'envoyez
            aucun fonds pour le moment : les instructions apparaîtront ici dès qu'elles seront validées.
          </Callout>
        ) : (
          <>
            <KeyValueList
              items={[
                { label: 'Montant dû', value: formatUsdt(instructions.data.amount_due.amount_units, { exact: true }) },
                {
                  label: 'Réseau',
                  value: (
                    <span className="ks-row">
                      <NetworkChip>{instructions.data.token}</NetworkChip>
                      <NetworkChip>TRC-20</NetworkChip>
                      <span>{instructions.data.network}</span>
                    </span>
                  ),
                },
              ]}
            />
            <Field label="Adresse de réception Kassa">
              <CopyField value={instructions.data.address} copyLabel="Copier l'adresse" />
            </Field>
            {instructions.data.warnings.length ? (
              <Callout tone="warning" title="Avant d'envoyer">
                <ul className="ks-stack" style={{ margin: 0, paddingLeft: 18, gap: 4 }}>
                  {instructions.data.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </Callout>
            ) : null}
            <SettlementForm />
          </>
        )}
      </CardBody>
    </Card>
  )
}

function SettlementForm() {
  const submit = useSubmitSettlement()
  const [submitted, setSubmitted] = useState<Settlement | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { tx_hash: '' } })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const settlement = await submit.mutateAsync(values.tx_hash.trim())
      setSubmitted(settlement)
      reset()
    } catch (error) {
      const message =
        error instanceof ApiError ? (error.firstFieldError('tx_hash') ?? error.message) : 'Le règlement n’a pas pu être soumis.'
      setError('tx_hash', { message })
    }
  })

  return (
    <form className="ks-stack" onSubmit={(e) => void onSubmit(e)} noValidate>
      <Field
        label="J'ai envoyé le règlement : hash de la transaction"
        help="Copiez le hash (identifiant de transaction) depuis votre portefeuille après l'envoi."
        error={errors.tx_hash?.message}
      >
        <Input mono autoComplete="off" spellCheck={false} invalid={Boolean(errors.tx_hash)} {...register('tx_hash')} />
      </Field>
      <div className="ks-row">
        <Button type="submit" variant="primary" loading={submit.isPending}>
          Soumettre pour vérification
        </Button>
      </div>
      {submitted ? (
        <Callout tone="info" title="Vérification en cours">
          Vérification en cours : le règlement ne sera confirmé qu'après vérification sur la blockchain. Transaction{' '}
          <span className="ks-mono">{shortHash(submitted.tx_hash)}</span>.
        </Callout>
      ) : null}
    </form>
  )
}

/** Historique des règlements soumis, avec leur statut de vérification serveur. */
export function SettlementsCard() {
  const settlements = useSettlements()

  const columns: Column<Settlement>[] = [
    { key: 'date', header: 'Soumis le', cell: (s) => formatDateTime(s.created_at) },
    {
      key: 'hash',
      header: 'Transaction',
      cell: (s) => <CopyField value={s.tx_hash} display={shortHash(s.tx_hash)} copyLabel="Copier le hash" />,
    },
    {
      key: 'status',
      header: 'Statut',
      cell: (s) => {
        const entry = SETTLEMENT_STATUS[s.status]
        return (
          <div className="ks-stack" style={{ gap: 4 }}>
            <Badge tone={entry?.tone ?? 'neutral'}>{entry?.label ?? s.status}</Badge>
            {s.status === 'rejected' && s.rejection_reason ? <span className="ks-small ks-muted">{s.rejection_reason}</span> : null}
          </div>
        )
      },
    },
    {
      key: 'amount',
      header: 'Montant vérifié',
      align: 'right',
      cell: (s) => (s.status === 'confirmed' ? formatUsdt(s.amount.amount_units) : <span className="ks-muted">—</span>),
    },
  ]

  return (
    <TableSection title="Règlements">
        {settlements.isError ? (
          <ErrorState description={settlements.error.message} onRetry={() => void settlements.refetch()} />
        ) : (
          <DataTable
            caption="Règlements de commissions soumis"
            columns={columns}
            rows={settlements.data?.data}
            getRowId={(s) => s.id}
            loading={settlements.isPending}
            empty={
              <EmptyState
                icon={<Wallet size={22} />}
                title="Aucun règlement soumis"
                description="Après avoir envoyé un règlement en USDT, soumettez le hash de la transaction pour qu'il soit vérifié."
              />
            }
          />
        )}
    </TableSection>
  )
}
