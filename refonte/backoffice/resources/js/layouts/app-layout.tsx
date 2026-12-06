import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, type ReactNode } from 'react';
import { toast } from 'sonner';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import BrandLogo from '@/components/brand-logo';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import {
    ArrowLeft,
    Bell,
    BookOpen,
    ChartColumn,
    ChevronDown,
    House,
    Inbox,
    LogOut,
    Send,
    SlidersHorizontal,
    User,
    Users,
    type LucideIcon,
} from 'lucide-react';

type NavItem = { label: string; href: string; icon: LucideIcon; active: (url: string) => boolean; badge?: number };

const RECEIVED_URL = '/quotes';
const QUOTES_URL = '/quotes?view=quotes';

const iconButton =
    'relative flex size-8 shrink-0 items-center justify-center rounded-md border bg-card text-secondary-foreground transition-colors hover:bg-accent';

export default function AppLayout({ title, children }: { title?: string; children: ReactNode }) {
    const { auth, flash, nav } = usePage<SharedData>().props;
    const currentUrl = usePage().url;
    const receivedCount = nav?.received_count ?? 0;
    const notifications = nav?.notifications ?? [];

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    const items: NavItem[] = [
        { label: 'Accueil', href: '/', icon: House, active: (url) => url === '/' },
        {
            label: 'Commandes',
            href: RECEIVED_URL,
            icon: Inbox,
            active: (url) => url.startsWith('/quotes') && !url.includes('view=quotes'),
            badge: receivedCount,
        },
        { label: 'Devis', href: QUOTES_URL, icon: Send, active: (url) => url.startsWith('/quotes?view=quotes') },
        { label: 'Clients', href: '/clients', icon: Users, active: (url) => url.startsWith('/clients') },
        { label: 'Pilotage', href: '/pilotage', icon: ChartColumn, active: (url) => url.startsWith('/pilotage') },
    ];

    return (
        <div className="min-h-screen bg-background">
            <header className="mx-auto grid max-w-screen-2xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3">
                <div>
                    {currentUrl !== '/' && (
                        <button type="button" aria-label="Retour" className={iconButton} onClick={() => window.history.back()}>
                            <ArrowLeft className="size-4" />
                        </button>
                    )}
                </div>

                <Link href="/" aria-label="Accueil">
                    <BrandLogo className="h-7" />
                </Link>

                <div className="flex items-center justify-end gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            aria-label={`Notifications : ${receivedCount}`}
                            title={`Notifications : ${receivedCount}`}
                            className={cn(iconButton, 'outline-none focus-visible:ring-2 focus-visible:ring-ring')}
                        >
                            <Bell className="size-4" />
                            {receivedCount > 0 && <span className="absolute top-1.5 right-2 size-1.5 rounded-full bg-destructive" />}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72">
                            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {notifications.map((notification) => (
                                <DropdownMenuItem key={notification.id} asChild>
                                    <a href={notification.url} className="flex items-center justify-between gap-3">
                                        <span className="min-w-0">
                                            <span className="block truncate font-bold">{notification.number}</span>
                                            <span className="block truncate text-xs text-muted-foreground">{notification.client}</span>
                                        </span>
                                        <span className="shrink-0 text-xs text-muted-foreground">{notification.date}</span>
                                    </a>
                                </DropdownMenuItem>
                            ))}
                            {notifications.length === 0 && <p className="px-2 py-3 text-center text-sm text-muted-foreground">Aucune notification</p>}
                            {receivedCount > notifications.length && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <a href={RECEIVED_URL}>Voir toutes les commandes</a>
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger className="flex items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-secondary text-secondary-foreground">
                                <User className="size-4" />
                            </span>
                            <span className="hidden leading-tight sm:block">
                                <span className="block text-sm font-black">{auth.user?.name}</span>
                                <span className="block text-xs text-muted-foreground">Administrateur</span>
                            </span>
                            <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem asChild>
                                <a href={`/users/${auth.user?.id}/edit`}>
                                    <User />
                                    Mon profil
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a href="/companies">
                                    <SlidersHorizontal />
                                    Configuration
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a href="/documentation">
                                    <BookOpen />
                                    Documentation
                                </a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => router.post('/logout')}>
                                <LogOut />
                                Déconnexion
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>

            <div className="mx-auto max-w-screen-2xl px-4">
                <nav aria-label="Navigation principale" className="flex items-center gap-1 overflow-x-auto rounded-lg bg-primary p-1 [scrollbar-width:none]">
                    {items.map((item) => {
                        const active = item.active(currentUrl);
                        const Icon = item.icon;

                        return (
                            <a
                                key={item.label}
                                href={item.href}
                                aria-label={item.label}
                                title={item.label}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'flex h-8 shrink-0 items-center justify-center gap-2 rounded-md px-3 text-sm font-bold transition-colors max-sm:flex-1 max-sm:px-2',
                                    active ? 'bg-white text-secondary-foreground' : 'text-white/85 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                                {/* Sur téléphone, seule la page en cours garde son libellé pour que tout tienne sur une ligne. */}
                                <span className={active ? undefined : 'max-sm:hidden'}>{item.label}</span>
                                {!!item.badge && (
                                    <span
                                        className={cn(
                                            'flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-black',
                                            active ? 'bg-primary text-white' : 'bg-white text-secondary-foreground',
                                        )}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </a>
                        );
                    })}
                </nav>
            </div>

            <main className="mx-auto max-w-screen-2xl px-4 py-4">
                {title && <h1 className="mb-6 text-2xl font-black tracking-tight">{title}</h1>}
                {children}
            </main>

            <Toaster richColors position="top-right" />
        </div>
    );
}
