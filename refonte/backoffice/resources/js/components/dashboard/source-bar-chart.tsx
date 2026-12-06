import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { euro } from '@/lib/utils';

const LABELS: Record<string, string> = { cart: 'Panier', quote_request: 'Demande de devis', manual: 'Manuel' };

const compact = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });

export default function SourceBarChart({ data }: { data: { source: string; total: number }[] }) {
    const rows = data.map((item) => ({ ...item, label: LABELS[item.source] }));
    const empty = rows.every((item) => item.total === 0);

    return (
        <Card className="gap-3 py-4">
            <CardHeader className="px-4">
                <CardTitle>Gains par origine</CardTitle>
            </CardHeader>
            <CardContent className="px-4">
                {empty ? (
                    <p className="flex h-44 items-center justify-center text-sm text-muted-foreground">Aucune vente sur cette période.</p>
                ) : (
                    <div className="h-44">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
                                <CartesianGrid horizontal={false} stroke="var(--border)" />
                                <XAxis
                                    type="number"
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value: number) => compact.format(value)}
                                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="label"
                                    width={112}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                                />
                                <Tooltip
                                    cursor={{ fill: 'var(--muted)' }}
                                    content={({ active, payload }) =>
                                        active && payload?.[0] ? (
                                            <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs">
                                                <span className="font-bold">{payload[0].payload.label}</span> : {euro(payload[0].payload.total)}
                                            </div>
                                        ) : null
                                    }
                                />
                                <Bar dataKey="total" fill="#3A5BB0" barSize={16} radius={[0, 4, 4, 0]} isAnimationActive={false} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
