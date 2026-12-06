import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import FilterSelect from '@/components/filter-select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn, euro } from '@/lib/utils';
import type { ActivityPoint, DashboardFilters } from '@/types';

type View = 'amounts' | 'volumes';

// Une vue par unité : euros et volumes ne partagent jamais le même axe.
const VIEWS: Record<View, { label: string; series: { key: keyof ActivityPoint; label: string; color: string }[] }> = {
    amounts: {
        label: 'Montants',
        series: [
            { key: 'quoted', label: 'Montant devisé', color: '#E08A3C' },
            { key: 'revenue', label: "Chiffre d'affaires", color: '#3A5BB0' },
        ],
    },
    volumes: {
        label: 'Volumes',
        series: [
            { key: 'quotes', label: 'Devis créés', color: '#E08A3C' },
            { key: 'sales', label: 'Ventes', color: '#3A5BB0' },
        ],
    },
};

const PERIODS = [
    { value: '7d', label: '7 derniers jours' },
    { value: '30d', label: '30 derniers jours' },
    { value: '90d', label: '3 derniers mois' },
    { value: '12m', label: '12 derniers mois' },
];

const compact = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });

interface Props {
    data: ActivityPoint[];
    /** Sans filtres, le graphique suit ceux de la page. */
    filters?: DashboardFilters;
    onFilter?: (changes: Partial<DashboardFilters>) => void;
}

export default function ActivityAreaChart({ data, filters, onFilter }: Props) {
    const [view, setView] = useState<View>('amounts');
    const { series } = VIEWS[view];
    const format = (value: number) => (view === 'amounts' ? euro(value) : String(value));
    const totalOf = (key: keyof ActivityPoint) => data.reduce((sum, point) => sum + Number(point[key]), 0);

    return (
        <Card className="gap-3 py-4 lg:col-span-2">
            <CardHeader className="grid-cols-[1fr_auto] gap-3 px-4">
                <div className="col-span-2 space-y-1.5 sm:col-span-1">
                    <CardTitle>Activité commerciale</CardTitle>
                    <CardDescription className="text-xs">
                        {series.map((s) => `${s.label} : ${format(totalOf(s.key))}`).join(' · ')}
                    </CardDescription>
                </div>
                <div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-end">
                    <div role="group" aria-label="Unité" className="flex h-8 rounded-md border bg-muted p-0.5">
                        {(Object.keys(VIEWS) as View[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={view === key}
                                onClick={() => setView(key)}
                                className={cn(
                                    'rounded-[4px] px-2.5 text-xs font-bold transition-colors',
                                    view === key ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                {VIEWS[key].label}
                            </button>
                        ))}
                    </div>
                    {filters && onFilter && (
                        <FilterSelect label="Période" value={filters.chart_period} options={PERIODS} onChange={(chart_period) => onFilter({ chart_period })} />
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col px-4">
                <div className="min-h-64 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <defs>
                                {series.map((s) => (
                                    <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={s.color} stopOpacity={0.35} />
                                        <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid vertical={false} stroke="var(--border)" />
                            <XAxis
                                dataKey="label"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={32}
                                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                            />
                            <YAxis
                                width={44}
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={view === 'amounts'}
                                tickFormatter={(value: number) => compact.format(value)}
                                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                            />
                            <Tooltip
                                cursor={{ stroke: 'var(--muted-foreground)', strokeDasharray: '3 3' }}
                                content={({ active, payload, label }) =>
                                    active && payload?.length ? (
                                        <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs">
                                            <p className="mb-1 font-bold">{label}</p>
                                            {series.map((s) => (
                                                <p key={s.key} className="flex items-center gap-2">
                                                    <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: s.color }} />
                                                    <span className="text-muted-foreground">{s.label}</span>
                                                    <span className="ml-auto pl-3 font-bold">{format(Number(payload[0].payload[s.key]))}</span>
                                                </p>
                                            ))}
                                        </div>
                                    ) : null
                                }
                            />
                            {series.map((s) => (
                                <Area
                                    key={s.key}
                                    dataKey={s.key}
                                    name={s.label}
                                    type="monotone"
                                    stroke={s.color}
                                    strokeWidth={2}
                                    fill={`url(#fill-${s.key})`}
                                    isAnimationActive={false}
                                />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <ul className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
                    {series.map((s) => (
                        <li key={s.key} className="flex items-center gap-2 text-muted-foreground">
                            <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: s.color }} />
                            {s.label}
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
