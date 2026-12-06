import { Head, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import ActivityAreaChart from '@/components/dashboard/activity-area-chart';
import SourceBarChart from '@/components/dashboard/source-bar-chart';
import StatusPieChart from '@/components/dashboard/status-pie-chart';
import FilterSelect from '@/components/filter-select';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn, euro } from '@/lib/utils';
import type { ActivityPoint, PilotageMetrics, StatusCount } from '@/types';
import {
    ArrowDownRight, ArrowUpRight, Clock, FileText, Handshake, Inbox, ReceiptEuro, Target, UserPlus, Wallet, type LucideIcon,
} from 'lucide-react';

const PERIODS = [
    { value: 'month', label: 'Mois en cours' },
    { value: '30d', label: '30 derniers jours' },
    { value: '90d', label: '3 derniers mois' },
    { value: '12m', label: '12 derniers mois' },
    { value: 'year', label: 'Année en cours' },
    { value: 'all', label: 'Depuis le début' },
];

const SOURCES = [
    { value: 'all', label: 'Toutes les sources' },
    { value: 'cart', label: 'Panier' },
    { value: 'quote_request', label: 'Demande de devis' },
    { value: 'manual', label: 'Manuel' },
];

interface Filters {
    period: string;
    source: string;
}

interface Props {
    filters: Filters;
    metrics: PilotageMetrics;
    previous: PilotageMetrics | null;
    statusBreakdown: StatusCount[];
    series: ActivityPoint[];
    gainsBySource: { source: string; total: number }[];
    topClients: { id: number; name: string; sales: number; total: number }[];
    topProducts: { name: string; quantity: number; total: number }[];
}

/** Écart avec la période précédente : en pourcentage, ou en points pour un taux. */
function Delta({ current, previous, points }: { current: number; previous?: number; points?: boolean }) {
    if (previous === undefined) return null;

    const diff = points ? current - previous : previous === 0 ? null : ((current - previous) / previous) * 100;
    if (diff === null) return <p className="text-xs text-muted-foreground">Pas de comparaison</p>;

    const Icon = diff >= 0 ? ArrowUpRight : ArrowDownRight;
    const value = `${Math.abs(diff).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ${points ? 'pts' : '%'}`;

    return (
        <p className={cn('flex items-center gap-0.5 text-xs font-bold', diff >= 0 ? 'text-emerald-700' : 'text-red-700')}>
            <Icon className="size-3.5" aria-hidden="true" />
            {diff >= 0 ? '+' : '−'}{value}
            <span className="ml-1 font-normal text-muted-foreground">vs période préc.</span>
        </p>
    );
}

function Stat({ icon: Icon, label, value, children }: { icon: LucideIcon; label: string; value: string; children?: ReactNode }) {
    return (
        <Card className="gap-0 py-0">
            <CardContent className="flex items-start gap-3 px-3 py-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <Icon className="size-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-base leading-tight font-bold">{value}</p>
                    {children}
                </div>
            </CardContent>
        </Card>
    );
}

function Ranking({ title, columns, empty, rows }: { title: string; columns: [string, string, string]; empty: string; rows: { key: string | number; cells: [ReactNode, string, string] }[] }) {
    return (
        <Card className="gap-3 py-4">
            <CardHeader className="px-4">
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="px-4">
                <Table>
                    <TableHeader className="bg-muted">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="rounded-tl-md px-3 font-bold">{columns[0]}</TableHead>
                            <TableHead className="px-3 text-right font-bold">{columns[1]}</TableHead>
                            <TableHead className="rounded-tr-md px-3 text-right font-bold">{columns[2]}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 && (
                            <TableRow><TableCell colSpan={3} className="py-8 text-center whitespace-normal text-muted-foreground">{empty}</TableCell></TableRow>
                        )}
                        {rows.map((row) => (
                            <TableRow key={row.key} className="even:bg-muted">
                                <TableCell className="max-w-44 truncate px-3 py-2.5 font-bold">{row.cells[0]}</TableCell>
                                <TableCell className="px-3 py-2.5 text-right">{row.cells[1]}</TableCell>
                                <TableCell className="px-3 py-2.5 text-right font-bold">{row.cells[2]}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

export default function Pilotage({ filters, metrics, previous, statusBreakdown, series, gainsBySource, topClients, topProducts }: Props) {
    const filter = (changes: Partial<Filters>) =>
        router.get('/pilotage', { ...filters, ...changes }, { preserveState: true, preserveScroll: true, replace: true });

    return (
        <AppLayout>
            <Head title="Pilotage" />

            <div className="mb-4 rounded-lg bg-primary px-4 py-4 text-center text-primary-foreground">
                <h1 className="text-lg font-black tracking-[0.18em] uppercase">Pilotage</h1>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
                <FilterSelect label="Période" value={filters.period} options={PERIODS} onChange={(period) => filter({ period })} />
                <FilterSelect label="Source" value={filters.source} options={SOURCES} onChange={(source) => filter({ source })} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Stat icon={Wallet} label="Gains" value={euro(metrics.gains)}>
                    <Delta current={metrics.gains} previous={previous?.gains} />
                </Stat>
                <Stat icon={Handshake} label="Ventes conclues" value={String(metrics.sales)}>
                    <Delta current={metrics.sales} previous={previous?.sales} />
                </Stat>
                <Stat icon={ReceiptEuro} label="Panier moyen" value={euro(metrics.average)}>
                    <Delta current={metrics.average} previous={previous?.average} />
                </Stat>
                <Stat icon={Target} label="Taux de conversion" value={`${metrics.conversion} %`}>
                    <Delta current={metrics.conversion} previous={previous?.conversion} points />
                </Stat>
                <Stat icon={Inbox} label="Commandes reçues" value={String(metrics.orders)}>
                    <Delta current={metrics.orders} previous={previous?.orders} />
                </Stat>
                <Stat icon={FileText} label="Devis créés" value={String(metrics.quotes)}>
                    <Delta current={metrics.quotes} previous={previous?.quotes} />
                </Stat>
                <Stat icon={Clock} label="En attente de réponse" value={String(metrics.pending)}>
                    <p className="text-xs text-muted-foreground">{euro(metrics.pending_amount)} en jeu</p>
                </Stat>
                <Stat icon={UserPlus} label="Nouveaux clients" value={String(metrics.clients)}>
                    <Delta current={metrics.clients} previous={previous?.clients} />
                </Stat>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <StatusPieChart data={statusBreakdown} />
                <ActivityAreaChart data={series} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <SourceBarChart data={gainsBySource} />
                <Ranking
                    title="Meilleurs clients"
                    columns={['Client', 'Ventes', 'Gains']}
                    empty="Aucune vente sur cette période."
                    rows={topClients.map((client) => ({
                        key: client.id,
                        cells: [<a href={`/clients/${client.id}`} className="hover:underline">{client.name}</a>, String(client.sales), euro(client.total)],
                    }))}
                />
                <Ranking
                    title="Produits les plus vendus"
                    columns={['Produit', 'Qté', 'Gains']}
                    empty="Aucune vente sur cette période."
                    rows={topProducts.map((product) => ({
                        key: product.name,
                        cells: [product.name, product.quantity.toLocaleString('fr-FR'), euro(product.total)],
                    }))}
                />
            </div>
        </AppLayout>
    );
}
