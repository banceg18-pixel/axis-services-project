export interface User {
    id: number;
    name: string;
    email: string;
}

export interface AppNotification {
    id: number;
    number: string;
    client: string | null;
    date: string;
    url: string;
}

export interface SharedData {
    auth: { user: User | null };
    company: { name: string | null; logo_url: string | null };
    flash: { success?: string | null; error?: string | null };
    nav: { received_count: number; notifications: AppNotification[] };
    [key: string]: unknown;
}

export const STATUS_LABELS: Record<string, string> = {
    received: 'Reçu',
    draft: 'Brouillon',
    sent: 'Envoyé',
    accepted: 'Accepté',
    rejected: 'Refusé',
    expired: 'Expiré',
};

export interface DashboardFilters {
    stats_period: string;
    stats_source: string;
    chart_period: string;
}

export interface PilotageMetrics {
    gains: number;
    sales: number;
    average: number;
    conversion: number;
    orders: number;
    quotes: number;
    pending: number;
    pending_amount: number;
    rejected: number;
    clients: number;
}

export interface StatusCount {
    status: string;
    count: number;
}

export interface ActivityPoint {
    label: string;
    revenue: number;
    quoted: number;
    sales: number;
    quotes: number;
}

export interface Client {
    id: number;
    name: string;
    first_name: string;
    last_name: string | null;
    email: string;
    phone: string | null;
    address: string | null;
    client_type: 'particulier' | 'pro';
    quotes_count?: number;
}

export interface Quote {
    id: number;
    quote_number: string;
    source: 'cart' | 'quote_request' | 'manual';
    status: string;
    wc_order_id: number | null;
    wc_status: string | null;
    total_amount: string | number;
    currency: string;
    valid_until: string | null;
    language: 'fr' | 'de';
    rib_sent: boolean;
    created_at: string;
    client?: Client | null;
}
