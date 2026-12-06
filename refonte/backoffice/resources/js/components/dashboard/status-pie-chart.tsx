import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import FilterSelect from '@/components/filter-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { STATUS_LABELS, type DashboardFilters, type StatusCount } from '@/types';

// Palette validée (daltonisme compris) : ne pas réordonner sans relancer la validation.
const STATUS_COLORS: Record<string, string> = {
    received: '#7C5CBF',
    sent: '#D9A520',
    accepted: '#1F9E7A',
    draft: '#5B8DC9',
    rejected: '#C94A4A',
    expired: '#E08A3C',
};

const PERIODS = [
    { value: 'all', label: 'Depuis le début' },
    { value: '30d', label: '30 derniers jours' },
    { value: '90d', label: '3 derniers mois' },
    { value: '12m', label: '12 derniers mois' },
];

const SOURCES = [
    { value: 'all', label: 'Toutes les sources' },
    { value: 'cart', label: 'Panier' },
    { value: 'quote_request', label: 'Demande de devis' },
    { value: 'manual', label: 'Manuel' },
];

interface Props {
    data: StatusCount[];
    /** Sans filtres, le graphique suit ceux de la page. */
    filters?: DashboardFilters;
    onFilter?: (changes: Partial<DashboardFilters>) => void;
}

export default function StatusPieChart({ data, filters, onFilter }: Props) {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    const slices = data.filter((item) => item.count > 0);

    return (
        <Card className="gap-3 py-4 lg:col-span-1">
            <CardHeader className="gap-3 px-4">
                <CardTitle>Statistiques Devis</CardTitle>
                {filters && onFilter && (
                    <div className="flex flex-wrap gap-2">
                        <FilterSelect label="Période" value={filters.stats_period} options={PERIODS} onChange={(stats_period) => onFilter({ stats_period })} />
                        <FilterSelect label="Source" value={filters.stats_source} options={SOURCES} onChange={(stats_source) => onFilter({ stats_source })} />
                    </div>
                )}
            </CardHeader>
            <CardContent className="px-4">
                {total === 0 ? (
                    <p className="flex h-44 items-center justify-center text-sm text-muted-foreground">Aucun devis pour ces filtres.</p>
                ) : (
                    <div className="relative h-44">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Tooltip
                                    content={({ active, payload }) =>
                                        active && payload?.[0] ? (
                                            <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs">
                                                <span className="font-bold">{STATUS_LABELS[payload[0].payload.status]}</span> : {payload[0].payload.count}
                                            </div>
                                        ) : null
                                    }
                                />
                                <Pie
                                    data={slices}
                                    dataKey="count"
                                    nameKey="status"
                                    innerRadius="62%"
                                    outerRadius="92%"
                                    startAngle={90}
                                    endAngle={-270}
                                    stroke="var(--card)"
                                    strokeWidth={2}
                                    isAnimationActive={false}
                                >
                                    {slices.map((item) => (
                                        <Cell key={item.status} fill={STATUS_COLORS[item.status]} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl leading-none font-black">{total}</span>
                            <span className="mt-1 text-xs text-muted-foreground">devis</span>
                        </div>
                    </div>
                )}

                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                    {data.map((item) => (
                        <li key={item.status} className="flex items-center gap-2">
                            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: STATUS_COLORS[item.status] }} />
                            <span className="text-muted-foreground">{STATUS_LABELS[item.status]}</span>
                            <span className="ml-auto font-bold">{item.count}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
