import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Badge, Button, Card, CardBody, CardHeader, DataTable, Dialog, Field, Input, PageHeader, Select, Textarea, useToast } from '@/design-system'
import { api } from '@/lib/api'
import { useAdminMutation, useStaff, type StaffMember } from '../api'
import { QueryState, ReasonDialog } from '../components'
import { errorMessage } from '../lib'

const addSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide.'),
  role: z.string().min(1, 'Choisissez un rôle.'),
  reason: z.string().trim().min(5, 'Motif obligatoire (5 caractères minimum).'),
})
type AddValues = z.infer<typeof addSchema>

function RoleDialog({ member, roles, onClose }: { member: StaffMember; roles: Array<{ key: string; name: string }>; onClose: () => void }) {
  const toast = useToast()
  const [role, setRole] = useState(member.role ?? roles[0]?.key ?? '')
  const [reason, setReason] = useState('')
  const update = useAdminMutation(
    () => api(`/api/admin/staff/${encodeURIComponent(member.id)}`, { method: 'PATCH', body: { role, reason: reason.trim() } }),
    [['admin', 'staff']],
  )
  return (
    <Dialog
      open
      onClose={onClose}
      title={`Changer le rôle de ${member.name}`}
      actions={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={reason.trim().length < 5 || role === member.role}
            loading={update.isPending}
            onClick={() =>
              update.mutate(undefined, {
                onSuccess: () => {
                  toast.show({ tone: 'success', title: 'Rôle modifié' })
                  onClose()
                },
                onError: (e) => toast.show({ tone: 'danger', title: 'Modification refusée', description: errorMessage(e) }),
              })
            }
          >
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="ks-stack">
        <Field label="Rôle">
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            {roles.map((r) => (
              <option key={r.key} value={r.key}>
                {r.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Motif (obligatoire)" help="Enregistré dans le journal d'audit.">
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}

export function StaffPage() {
  const toast = useToast()
  const { data, isLoading, error, refetch } = useStaff()
  const [editing, setEditing] = useState<StaffMember | null>(null)
  const [removing, setRemoving] = useState<StaffMember | null>(null)
  const roles = data?.roles ?? []
  const roleName = (key: string | null) => roles.find((r) => r.key === key)?.name ?? key ?? '—'

  const add = useAdminMutation((body: AddValues) => api('/api/admin/staff', { method: 'POST', body }), [['admin', 'staff']])
  const remove = useAdminMutation(
    ({ id, reason }: { id: string; reason: string }) =>
      api(`/api/admin/staff/${encodeURIComponent(id)}`, { method: 'PATCH', body: { remove: true, reason } }),
    [['admin', 'staff']],
  )
  const form = useForm<AddValues>({ resolver: zodResolver(addSchema), defaultValues: { email: '', role: 'read_only', reason: '' } })

  return (
    <>
      <PageHeader crumb="Administration" title="Équipe d'administration" description="Principe du moindre privilège : attribuez le rôle le plus restreint suffisant." />
      <QueryState isLoading={isLoading} error={error} onRetry={() => void refetch()}>
        <Card style={{ overflow: 'hidden' }}>
          <DataTable
            caption="Membres de l'équipe d'administration"
            rows={data?.data}
            getRowId={(m) => m.id}
            empty="Aucun membre."
            columns={[
              {
                key: 'name',
                header: 'Membre',
                cell: (m) => (
                  <>
                    <b>{m.name}</b>
                    <br />
                    <span className="ks-small ks-muted">{m.email}</span>
                  </>
                ),
              },
              { key: 'role', header: 'Rôle', cell: (m) => roleName(m.role) },
              {
                key: '2fa',
                header: 'Double authentification',
                cell: (m) => (m.two_factor_enabled ? <Badge tone="success">Active</Badge> : <Badge tone="danger">À activer</Badge>),
              },
              {
                key: 'actions',
                header: <span className="ks-sr-only">Actions</span>,
                align: 'right',
                cell: (m) => (
                  <span className="ks-row" style={{ justifyContent: 'flex-end' }}>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(m)}>
                      Changer le rôle
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setRemoving(m)}>
                      Retirer
                    </Button>
                  </span>
                ),
              },
            ]}
          />
        </Card>

        <Card>
          <CardHeader title="Ajouter un membre" />
          <CardBody>
            <form
              className="ks-stack"
              noValidate
              onSubmit={form.handleSubmit(async (v) => {
                try {
                  await add.mutateAsync(v)
                  toast.show({ tone: 'success', title: 'Membre ajouté', description: 'Il devra activer la double authentification pour accéder à la console.' })
                  form.reset()
                } catch (e) {
                  toast.show({ tone: 'danger', title: 'Ajout refusé', description: errorMessage(e) })
                }
              })}
            >
              <p className="ks-small ks-muted" style={{ margin: 0 }}>
                La personne doit déjà posséder un compte Kassa.
              </p>
              <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
                <Field label="E-mail du compte" error={form.formState.errors.email?.message}>
                  <Input type="email" {...form.register('email')} />
                </Field>
                <Field label="Rôle" error={form.formState.errors.role?.message}>
                  <Select {...form.register('role')}>
                    {roles.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Motif (obligatoire)" error={form.formState.errors.reason?.message}>
                <Textarea {...form.register('reason')} />
              </Field>
              <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
                <Button type="submit" loading={form.formState.isSubmitting}>
                  Ajouter
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </QueryState>

      {editing ? <RoleDialog member={editing} roles={roles} onClose={() => setEditing(null)} /> : null}
      <ReasonDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={`Retirer ${removing?.name ?? ''} de l'équipe ?`}
        description="Le compte est conservé mais perd tout accès à la console d'administration."
        confirmLabel="Retirer"
        tone="danger"
        successMessage="Membre retiré"
        onConfirm={(reason) => remove.mutateAsync({ id: removing?.id ?? '', reason })}
      />
    </>
  )
}
