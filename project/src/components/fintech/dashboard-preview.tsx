import {
  LayoutDashboard,
  CreditCard,
  Wallet,
  ArrowLeftRight,
  BarChart3,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Sparkline } from "./sparkline";
import { cn } from "@/lib/utils";

/**
 * Hero product mock-up. An original, non-interactive representation of the
 * Pacrau merchant dashboard using placeholder demo figures (clearly fictional
 * sample data).
 */

const navItems = [
  { icon: LayoutDashboard, label: "Tableau de bord", active: true },
  { icon: CreditCard, label: "Paiements" },
  { icon: ArrowLeftRight, label: "Transactions" },
  { icon: Wallet, label: "Portefeuille" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Settings, label: "Paramètres" },
];

const stats = [
  { label: "Encaissé (30j)", value: "24 980 USDT", delta: "4.2%", up: true, color: "var(--brand-blue-light)", seed: 3 },
  { label: "En attente", value: "3", delta: "2 min", up: true, color: "#2fb67a", seed: 7 },
  { label: "Confirmés (30j)", value: "128", delta: "6.1%", up: true, color: "#26a17b", seed: 11 },
  { label: "Taux de confirmation", value: "99.4%", delta: "0.3%", up: true, color: "var(--brand-purple)", seed: 15 },
];

export function DashboardPreview({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-white shadow-2xl ring-1 ring-black/5",
        className,
      )}
    >
      {/* Browser chrome */}
      <div className="flex items-center gap-2 border-b border-border bg-[#fcfcfd] px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <div className="mx-auto flex items-center gap-2 rounded-md bg-muted px-3 py-1 text-[0.72rem] text-muted-foreground">
          <span className="size-3 rounded-full border border-muted-foreground/40" />
          app.pacrau.com
        </div>
      </div>

      <div className="grid grid-cols-[180px_1fr] md:grid-cols-[200px_1fr]">
        {/* Sidebar */}
        <aside className="hidden sm:flex flex-col gap-1 border-r border-border bg-[#fafbfc] p-3">
          <div className="flex items-center gap-2 px-2 py-2">
            <span className="text-[0.95rem] font-medium text-[var(--ink)]">Pacrau</span>
          </div>
          <nav className="mt-2 flex flex-col gap-0.5">
            {navItems.map((n) => (
              <span
                key={n.label}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8rem]",
                  n.active
                    ? "bg-white font-medium text-[var(--ink)] shadow-sm ring-1 ring-black/5"
                    : "text-muted-foreground",
                )}
              >
                <n.icon className="size-4" strokeWidth={1.75} />
                {n.label}
              </span>
            ))}
          </nav>
        </aside>

        {/* Main */}
        <div className="p-4 md:p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[1rem] font-medium text-[var(--ink)]">Tableau de bord</h3>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Search className="size-4" />
              <Bell className="size-4" />
              <span className="size-7 rounded-full bg-gradient-to-br from-brand-blue to-brand-purple" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-white p-3">
                <p className="text-[0.68rem] text-muted-foreground">{s.label}</p>
                <p className="mt-0.5 text-[0.95rem] font-semibold text-[var(--ink)]">{s.value}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 text-[0.62rem] font-medium",
                      s.up ? "text-brand-green" : "text-brand-red",
                    )}
                  >
                    {s.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                    {s.delta}
                  </span>
                  <Sparkline color={s.color} seed={s.seed} width={52} height={18} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-xl border border-border bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[0.72rem] text-muted-foreground">Volume encaissé</p>
                <span className="rounded-md border border-border px-2 py-0.5 text-[0.62rem] text-muted-foreground">
                  30 derniers jours
                </span>
              </div>
              <p className="mt-1 text-[1.4rem] font-semibold text-[var(--ink)]">
                24,98K USDT <span className="text-[0.7rem] font-normal text-muted-foreground">vs 19,40K</span>
              </p>
              <BarsMini />
            </div>
            <div className="rounded-xl border border-border bg-white p-4">
              <p className="text-[0.72rem] text-muted-foreground">Conversion</p>
              <p className="mt-2 text-[0.8rem] font-medium text-[var(--ink)]">1 USDT ≈ 0,92 EUR</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-lg bg-muted px-2 py-1 text-[0.68rem]">USDT</span>
                <ArrowLeftRight className="size-3.5 text-muted-foreground" />
                <span className="rounded-lg bg-muted px-2 py-1 text-[0.68rem]">EUR</span>
              </div>
              <div className="mt-3 h-14">
                <Sparkline color="var(--brand-blue)" seed={21} width={220} height={56} className="w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BarsMini() {
  const bars = [40, 62, 48, 70, 55, 82, 60, 90, 72, 95, 80, 68];
  return (
    <div className="mt-3 flex h-20 items-end gap-1.5">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm"
          style={{
            height: `${h}%`,
            background:
              i % 3 === 0 ? "var(--brand-blue)" : "color-mix(in oklch, var(--brand-blue) 25%, white)",
          }}
        />
      ))}
    </div>
  );
}
