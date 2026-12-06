import { Head, router } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import ActivityAreaChart from '@/components/dashboard/activity-area-chart';
import StatusPieChart from '@/components/dashboard/status-pie-chart';
import FormDialog, { type FormDialogTarget } from '@/components/form-dialog';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { euro } from '@/lib/utils';
import { STATUS_LABELS, type ActivityPoint, type DashboardFilters, type Quote, type StatusCount } from '@/types';
import { DollarSign, CalendarDays, Eye, TrendingUp, Users, Plus, UserPlus } from 'lucide-react';

interface Props {
    filters: DashboardFilters;
    revenue: number;
    revenueMonth: number;
    conversion: number;
    totalClients: number;
    statusBreakdown: StatusCount[];
    series: ActivityPoint[];
    recentQuotes: Quote[];
}

const STATUS_CLASSES: Record<string, string> = {
    received: 'bg-purple-100 text-purple-800',
    sent: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-800',
    expired: 'bg-amber-100 text-amber-800',
};

function Kpi({ icon: Icon, label, value }: { icon: typeof DollarSign; label: string; value: string }) {
    return (
        <Card className="gap-0 py-0">
            <CardContent className="flex items-center gap-3 px-3 py-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <Icon className="size-4" strokeWidth={1.75} />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-base leading-tight font-bold">{value}</p>
                </div>
            </CardContent>
        </Card>
    );
}

export default function Dashboard(props: Props) {
    const [formDialog, setFormDialog] = useState<FormDialogTarget | null>(null);
    const closeFormDialog = useCallback(() => setFormDialog(null), []);

    const filterBy = (only: string) => (changes: Partial<DashboardFilters>) =>
        router.get('/', { ...props.filters, ...changes }, {
            only: [only, 'filters'],
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });

    return (
        <AppLayout>
            <Head title="Tableau de bord" />

            <div className="mb-4 flex flex-wrap justify-end gap-2">
                <Button size="sm" onClick={() => setFormDialog({ title: 'Nouveau devis', url: '/quotes/create', large: true })}>
                    <Plus className="size-4" /> Nouveau devis
                </Button>
                <Button size="sm" variant="outline" onClick={() => setFormDialog({ title: 'Nouveau client', url: '/clients/create' })}>
                    <UserPlus className="size-4" /> Nouveau client
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Kpi icon={DollarSign} label="Chiffre d'Affaires" value={euro(props.revenue)} />
                <Kpi icon={CalendarDays} label="Ce mois-ci" value={euro(props.revenueMonth)} />
                <Kpi icon={TrendingUp} label="Taux Conversion" value={`${props.conversion} %`} />
                <Kpi icon={Users} label="Total Clients" value={String(props.totalClients)} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <StatusPieChart data={props.statusBreakdown} filters={props.filters} onFilter={filterBy('statusBreakdown')} />
                <ActivityAreaChart data={props.series} filters={props.filters} onFilter={filterBy('series')} />
            </div>

            <Card className="mt-4 gap-3 py-4">
                <CardHeader className="flex flex-row items-center justify-between px-4">
                    <CardTitle>Devis récents</CardTitle>
                    <a href="/quotes?view=quotes" className="text-sm text-secondary-foreground hover:underline">Voir tout</a>
                </CardHeader>
                <CardContent className="px-4">
                    <Table>
                        <TableHeader className="bg-muted">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="rounded-tl-md px-3 font-bold">Numéro</TableHead>
                                <TableHead className="px-3 font-bold max-sm:hidden">Client</TableHead>
                                <TableHead className="px-3 font-bold">Total</TableHead>
                                <TableHead className="px-3 font-bold max-sm:hidden">Statut</TableHead>
                                <TableHead className="rounded-tr-md px-3 text-right font-bold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {props.recentQuotes.length === 0 && (
                                <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">Aucun devis.</TableCell></TableRow>
                            )}
                            {props.recentQuotes.map((q) => (
                                <TableRow key={q.id} className="even:bg-muted">
                                    <TableCell className="px-3 py-2.5 font-bold">
                                        {q.quote_number}
                                        <span className="block text-xs font-normal text-muted-foreground sm:hidden">{q.client?.name}</span>
                                    </TableCell>
                                    <TableCell className="px-3 py-2.5 text-muted-foreground max-sm:hidden">{q.client?.name}</TableCell>
                                    <TableCell className="px-3 py-2.5 font-bold">{euro(q.total_amount)}</TableCell>
                                    <TableCell className="px-3 py-2.5 max-sm:hidden">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_CLASSES[q.status] ?? 'bg-gray-100 text-gray-800'}`}>
                                            {STATUS_LABELS[q.status] ?? q.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-3 py-2.5 text-right">
                                        <a
                                            href={`/quotes/${q.id}`}
                                            aria-label={`Voir le devis ${q.quote_number}`}
                                            title="Voir le détail"
                                            className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                                        >
                                            <Eye className="size-4" />
                                        </a>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <FormDialog target={formDialog} onClose={closeFormDialog} />
        </AppLayout>
    );
}
