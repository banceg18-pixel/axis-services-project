import {
  Receipt,
  Bell,
  AlertTriangle,
  FileCheck2,
  Check,
} from "lucide-react";
import { IntegrationTile } from "./integration-tile";
import { cn } from "@/lib/utils";

/* ---- Payments list (real-time tracking) -------------------------------- */

const txns = [
  { name: "Commande #1042", date: "Il y a 2 min", tag: "Confirmé", amount: "+120 USDT", color: "#26a17b" },
  { name: "Paiement #1041", date: "Il y a 14 min", tag: "Confirmé", amount: "+45 USDT", color: "#0177cc" },
  { name: "Commande #1039", date: "Il y a 1 h", tag: "En attente", amount: "+300 USDT", color: "#f0b90b" },
  { name: "Facture #1038", date: "Il y a 3 h", tag: "Confirmé", amount: "+89 USDT", color: "#2fb67a" },
  { name: "Commande #1035", date: "Hier", tag: "Échec", amount: "+60 USDT", color: "#e5484d" },
];

export function TransactionsCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-white p-4 shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[0.85rem] font-medium text-[var(--ink)]">Paiements reçus</p>
        <span className="text-[0.75rem] text-brand-blue">Tout voir</span>
      </div>
      <ul className="mt-3 divide-y divide-border">
        {txns.map((t) => (
          <li key={t.name} className="flex items-center gap-3 py-2.5">
            <IntegrationTile initial={t.name[0]} color={t.color} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.82rem] font-medium text-[var(--ink)]">{t.name}</p>
              <p className="text-[0.7rem] text-muted-foreground">{t.date}</p>
            </div>
            <span className="hidden sm:inline rounded-md bg-muted px-2 py-0.5 text-[0.68rem] text-muted-foreground">
              {t.tag}
            </span>
            <span className="text-[0.82rem] font-semibold text-brand-green">{t.amount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Notification stack (payment events) ------------------------------- */

const notes = [
  { icon: Check, title: "Paiement confirmé", body: "120 USDT reçus pour la commande #1042", tint: "#eafaf0", color: "#248830" },
  { icon: Bell, title: "Paiement en attente", body: "En attente de confirmation sur la blockchain", tint: "#e8f5fd", color: "#0177cc" },
  { icon: AlertTriangle, title: "Montant incorrect", body: "Le montant reçu ne correspond pas à la commande", tint: "#fdeeee", color: "#e5484d" },
  { icon: Receipt, title: "Nouveau paiement", body: "Un client a initié un paiement en USDT", tint: "#f1f0ff", color: "#6a63ff" },
];

export function NotificationStack({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {notes.map((n) => (
        <div
          key={n.title}
          className="flex items-start gap-3 rounded-xl border border-border bg-white p-3 shadow-sm"
        >
          <span
            className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: n.tint, color: n.color }}
          >
            <n.icon className="size-4" />
          </span>
          <div>
            <p className="text-[0.82rem] font-medium text-[var(--ink)]">{n.title}</p>
            <p className="text-[0.75rem] text-muted-foreground">{n.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---- Volume card (merchant dashboard) ---------------------------------- */

export function BudgetCard({ className }: { className?: string }) {
  const pct = 83;
  return (
    <div className={cn("rounded-2xl border border-border bg-white p-5 shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <p className="text-[0.85rem] font-medium text-[var(--ink)]">Encaissements</p>
        <span className="rounded-md bg-muted px-2 py-0.5 text-[0.68rem] text-muted-foreground">ce mois</span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-[0.7rem] text-muted-foreground">Volume encaissé</p>
          <p className="text-[1.5rem] font-semibold text-[var(--ink)]">24,98K USDT</p>
        </div>
        <p className="text-[0.75rem] text-muted-foreground">objectif 30K</p>
      </div>
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-brand-blue" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[0.72rem]">
        <span className="font-medium text-[var(--ink)]">Progression {pct} %</span>
        <span className="text-muted-foreground">5,02K restants</span>
      </div>
      <button className="mt-4 w-full rounded-xl bg-[var(--ink)] py-2.5 text-[0.82rem] font-medium text-white">
        Voir le détail
      </button>
    </div>
  );
}

/* ---- Payment confirmation (payment page) ------------------------------- */

export function InvoiceScanCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-white p-5 shadow-sm", className)}>
      <div className="flex items-center gap-2 rounded-lg bg-[#eafaf0] px-3 py-2 text-[0.8rem] font-medium text-brand-green">
        <FileCheck2 className="size-4" />
        Paiement confirmé on-chain
      </div>
      <div className="mt-4 rounded-xl border border-dashed border-border p-4">
        <p className="text-[0.72rem] uppercase tracking-wide text-muted-foreground">Paiement</p>
        <p className="mt-1 text-[0.95rem] font-medium text-[var(--ink)]">Commande #1042</p>
        <div className="mt-3 space-y-2">
          {[
            ["Montant", "120 USDT"],
            ["Réseau", "Tron (TRC-20)"],
            ["Statut", "Confirmé"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between text-[0.8rem]">
              <span className="text-muted-foreground">{k}</span>
              <span className="font-medium text-[var(--ink)]">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- Connected wallet / networks visual -------------------------------- */

export function ConnectionsCard({ className }: { className?: string }) {
  const networks = [
    { initial: "T", color: "#ef4444" },
    { initial: "E", color: "#627eea" },
    { initial: "B", color: "#f0b90b" },
    { initial: "P", color: "#8247e5" },
    { initial: "S", color: "#14b8a6" },
  ];
  return (
    <div className={cn("rounded-2xl border border-border bg-white p-6 shadow-sm", className)}>
      <div className="flex items-center justify-center gap-3">
        {networks.map((a, i) => (
          <IntegrationTile key={i} initial={a.initial} color={a.color} />
        ))}
      </div>
      <div className="mx-auto mt-5 h-8 w-px bg-border" />
      <div className="rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <span className="text-[0.9rem] font-medium text-[var(--ink)]">Pacrau</span>
          <span className="text-[0.72rem] text-muted-foreground">Portefeuille connecté</span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple" />
          <span className="text-[0.72rem] text-muted-foreground">Trust Wallet · TR7…9xQ2</span>
        </div>
        <p className="mt-4 text-[0.72rem] font-medium text-muted-foreground">Derniers paiements</p>
        <ul className="mt-2 space-y-2">
          {["120 USDT confirmés", "45 USDT confirmés", "300 USDT en attente"].map((a) => (
            <li key={a} className="flex items-center gap-2 text-[0.78rem] text-[var(--ink)]/80">
              <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {a}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---- Receipt capture small visual -------------------------------------- */

export function ReceiptCard({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-white p-5 shadow-sm", className)}>
      <div className="flex items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
          <Receipt className="size-5" />
        </span>
        <div>
          <p className="text-[0.85rem] font-medium text-[var(--ink)]">Paiement détecté</p>
          <p className="text-[0.72rem] text-muted-foreground">Rapproché automatiquement</p>
        </div>
        <span className="ml-auto rounded-full bg-brand-green/10 px-2 py-1 text-[0.68rem] font-medium text-brand-green">
          Confirmé
        </span>
      </div>
    </div>
  );
}
