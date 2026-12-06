import { useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  CodeBlock,
  ConfirmDialog,
  CopyField,
  CountdownBanner,
  DataTable,
  DetailDrawer,
  EmptyState,
  ErrorState,
  Field,
  FilterChips,
  INVOICE_STATUS,
  Input,
  KeyValueList,
  NetworkChip,
  NonCustodialCallout,
  OtpInput,
  PAYMENT_STATUS,
  PageHeader,
  Pagination,
  QrCode,
  SearchInput,
  Select,
  Skeleton,
  StatCard,
  StatusBadge,
  StatusTimeline,
  Stepper,
  SuccessMark,
  Switch,
  Tabs,
  Textarea,
  tabPanelProps,
  useToast,
  type Column,
  type InvoiceStatus,
  type PaymentStatus,
  type SortState,
} from '@/design-system'
import { formatUsdt } from '@/lib/money'

/*
 * Catalogue des composants (mode développement uniquement).
 * Les valeurs ci-dessous sont des EXEMPLES D'AFFICHAGE, signalés comme tels : aucune ne provient d'un compte réel.
 */

interface SampleRow {
  id: string
  reference: string
  status: PaymentStatus
  amountUnits: string
}

const SAMPLE_ROWS: SampleRow[] = [
  { id: '1', reference: 'EXEMPLE-0001', status: 'confirmed', amountUnits: '125000000' },
  { id: '2', reference: 'EXEMPLE-0002', status: 'pending', amountUnits: '40000000' },
  { id: '3', reference: 'EXEMPLE-0003', status: 'expired', amountUnits: '9990000' },
]

const SAMPLE_COLUMNS: Column<SampleRow>[] = [
  { key: 'reference', header: 'Référence', cell: (r) => r.reference, mono: true, sortable: true },
  { key: 'status', header: 'Statut', cell: (r) => <StatusBadge kind="payment" status={r.status} /> },
  { key: 'amount', header: 'Montant', cell: (r) => formatUsdt(r.amountUnits), align: 'right', sortable: true },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} />
      <CardBody className="ks-stack">{children}</CardBody>
    </Card>
  )
}

export default function ComponentsCatalog() {
  const toast = useToast()
  const [switchOn, setSwitchOn] = useState(true)
  const [otp, setOtp] = useState('481')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'pending'>('all')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'a' | 'b'>('a')
  const [sort, setSort] = useState<SortState>({ key: 'reference', direction: 'asc' })
  const [page, setPage] = useState(1)
  const [tableState, setTableState] = useState<'data' | 'loading' | 'empty'>('data')
  const [expiresAt] = useState(() => new Date(Date.now() + 14 * 60 * 1000).toISOString())

  return (
    <div className="ks-main" style={{ maxWidth: 1100, margin: '0 auto' }}>
      <PageHeader
        crumb="Développement"
        title="Catalogue des composants"
        description="Visible uniquement en mode développement. Les valeurs affichées sont des exemples, pas des données réelles."
      />

      <Section title="Boutons">
        <div className="ks-row">
          <Button>Créer une demande</Button>
          <Button variant="secondary">Exporter</Button>
          <Button variant="ghost">Annuler</Button>
          <Button variant="danger">Révoquer</Button>
          <Button variant="accent">Créer un compte</Button>
        </div>
        <div className="ks-row">
          <Button size="sm">Petit</Button>
          <Button size="lg">Grand</Button>
          <Button disabled>Désactivé</Button>
          <Button loading>Enregistrement</Button>
          <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />}>
            Avec icône
          </Button>
        </div>
      </Section>

      <Section title="Formulaires">
        <div className="ks-grid ks-grid--2" style={{ gap: 16 }}>
          <Field label="Nom commercial" help="Affiché à vos clients sur la page de paiement.">
            <Input placeholder="Votre entreprise" />
          </Field>
          <Field label="Adresse TRON" error="Cette adresse n'est pas une adresse TRON valide. Elle doit commencer par T.">
            <Input mono defaultValue="0x12ab" />
          </Field>
          <Field label="Fréquence">
            <Select defaultValue="monthly">
              <option value="weekly">Hebdomadaire</option>
              <option value="monthly">Mensuelle</option>
            </Select>
          </Field>
          <Field label="Description">
            <Textarea placeholder="Commande, prestation…" />
          </Field>
        </div>
        <Checkbox label="J'accepte les conditions d'utilisation." defaultChecked />
        <Switch checked={switchOn} onChange={setSwitchOn} label="Notifications par e-mail" description="Paiement confirmé, facture émise" />
        <OtpInput value={otp} onChange={setOtp} />
        <div className="ks-row">
          <SearchInput value={search} onChange={setSearch} placeholder="Rechercher une référence…" label="Rechercher" />
        </div>
        <FilterChips
          label="Filtrer par statut"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Tous' },
            { value: 'confirmed', label: 'Confirmés' },
            { value: 'pending', label: 'En attente' },
          ]}
        />
        <Tabs
          idPrefix="demo"
          label="Exemple d'onglets"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'a', label: 'Premier' },
            { value: 'b', label: 'Second' },
          ]}
        />
        <div {...tabPanelProps('demo', tab)} className="ks-small ks-muted">
          Contenu de l'onglet {tab === 'a' ? 'Premier' : 'Second'}.
        </div>
      </Section>

      <Section title="Statuts">
        <div className="ks-row">
          {(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((status) => (
            <StatusBadge key={status} kind="payment" status={status} />
          ))}
        </div>
        <div className="ks-row">
          {(Object.keys(INVOICE_STATUS) as InvoiceStatus[]).map((status) => (
            <StatusBadge key={status} kind="invoice" status={status} />
          ))}
        </div>
        <div className="ks-row">
          <Badge tone="brand">Simulation</Badge>
          <NetworkChip>USDT</NetworkChip>
          <NetworkChip>TRC-20</NetworkChip>
        </div>
      </Section>

      <Section title="Données">
        <div className="ks-grid ks-grid--3">
          <StatCard label="Exemple de chiffre" value={formatUsdt('1234560000')} sub="Valeur d'exemple" />
          <StatCard label="Chargement" value={<Skeleton width={120} height={28} />} />
          <StatCard label="Compte vide" value="—" sub="Aucune donnée" />
        </div>
        <FilterChips
          label="État du tableau"
          value={tableState}
          onChange={setTableState}
          options={[
            { value: 'data', label: 'Avec données' },
            { value: 'loading', label: 'Chargement' },
            { value: 'empty', label: 'Vide' },
          ]}
        />
        <DataTable
          caption="Exemple de tableau"
          columns={SAMPLE_COLUMNS}
          rows={tableState === 'empty' ? [] : SAMPLE_ROWS}
          loading={tableState === 'loading'}
          getRowId={(r) => r.id}
          sort={sort}
          onSortChange={setSort}
          onRowClick={() => setDrawerOpen(true)}
          empty={<EmptyState title="Aucun paiement" description="Créez une demande de paiement pour commencer." />}
          footer={<Pagination page={page} pageCount={3} onPageChange={setPage} />}
        />
        <CopyField value="T_EXEMPLE_ADRESSE_NON_VALIDE" copyLabel="Copier l'adresse d'exemple" />
        <KeyValueList
          items={[
            { label: 'Réseau', value: 'TRON (TRC-20)' },
            { label: 'Montant attendu', value: formatUsdt('100004200', { exact: true }) },
            { label: 'Transaction', value: 'exemple…hash', mono: true },
          ]}
        />
        <StatusTimeline
          events={[
            { id: '1', title: 'Demande créée', meta: 'Exemple' },
            { id: '2', title: 'Transfert détecté', meta: 'Exemple' },
            { id: '3', title: 'Confirmation définitive', meta: 'En attente', pending: true },
          ]}
        />
        <CodeBlock label="Exemple de requête">
          <span className="c"># Exemple de requête</span>
          {'\n'}
          <span className="k">POST</span> /api/v1/payment-requests
        </CodeBlock>
      </Section>

      <Section title="Retours et états">
        <Callout tone="info" title="Information">
          Message d'information.
        </Callout>
        <Callout tone="warning" title="Attention">
          Problème récupérable.
        </Callout>
        <Callout tone="danger" title="Ne saisissez jamais votre phrase de récupération">
          Kassa ne vous la demandera jamais.
        </Callout>
        <NonCustodialCallout />
        <div className="ks-grid ks-grid--2">
          <Card>
            <EmptyState title="Aucune donnée" description="État vide avec instructions." />
          </Card>
          <Card>
            <ErrorState onRetry={() => toast.show({ tone: 'info', title: 'Nouvel essai demandé' })} />
          </Card>
        </div>
        <div className="ks-row">
          <Button variant="secondary" onClick={() => toast.show({ tone: 'success', title: 'Enregistré' })}>
            Notification de succès
          </Button>
          <Button variant="secondary" onClick={() => toast.show({ tone: 'danger', title: 'Échec', description: 'Réessayez.' })}>
            Notification d'erreur
          </Button>
          <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
            Ouvrir le panneau
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Action confirmée
          </Button>
        </div>
      </Section>

      <Section title="Navigation et paiement">
        <Stepper steps={[{ label: 'Entreprise' }, { label: 'Facturation' }, { label: 'Portefeuille' }, { label: 'Vérification' }, { label: 'Terminé' }]} current={2} />
        <div className="ks-row">
          <Avatar initials="KA" />
          <Avatar initials="EX" tone="accent" />
          <Avatar initials="K" tone="brand" square />
        </div>
        <div className="ks-grid ks-grid--2">
          <div className="ks-stack">
            <QrCode value="EXEMPLE-QR-NON-PAYABLE" label="QR code d'exemple, non payable" />
            <CountdownBanner expiresAt={expiresAt} />
          </div>
          <div className="ks-stack" style={{ textAlign: 'center' }}>
            <SuccessMark />
            <h3 className="ks-h2">Paiement confirmé</h3>
            <p className="ks-muted" style={{ margin: 0 }}>
              État affiché uniquement après confirmation par le serveur.
            </p>
          </div>
        </div>
      </Section>

      <DetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Détail d'exemple"
        footer={
          <Button variant="secondary" block onClick={() => setDrawerOpen(false)}>
            Fermer
          </Button>
        }
      >
        <StatusBadge kind="payment" status="confirming" />
        <p className="ks-muted">Panneau de détail : Échap ferme, le focus reste dans le panneau.</p>
      </DetailDrawer>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirmer l'action"
        description="Exemple d'action sensible exigeant un motif."
        confirmLabel="Confirmer"
        tone="danger"
        reasonLabel="Motif"
        onConfirm={(reason) => {
          setConfirmOpen(false)
          toast.show({ tone: 'success', title: 'Action confirmée', description: `Motif : ${reason ?? ''}` })
        }}
      />
    </div>
  )
}
