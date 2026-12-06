import { Check, Clock, Copy, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

function QrGlyph({ className }: { className?: string }) {
  const n = 25;
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);

  const modules: [number, number][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (inFinder(x, y)) continue;
      if ((x * 7 + y * 13 + x * y * 3) % 10 < 4) modules.push([x, y]);
    }
  }

  const Finder = ({ fx, fy }: { fx: number; fy: number }) => (
    <>
      <rect x={fx} y={fy} width={7} height={7} rx={1.6} fill="currentColor" />
      <rect x={fx + 1} y={fy + 1} width={5} height={5} rx={1} fill="white" />
      <rect
        x={fx + 2}
        y={fy + 2}
        width={3}
        height={3}
        rx={0.7}
        fill="currentColor"
      />
    </>
  );

  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      className={cn("text-foreground", className)}
      aria-hidden="true"
    >
      <Finder fx={0} fy={0} />
      <Finder fx={n - 7} fy={0} />
      <Finder fx={0} fy={n - 7} />
      {modules.map(([x, y], i) => (
        <rect key={i} x={x + 0.1} y={y + 0.1} width={0.8} height={0.8} fill="currentColor" />
      ))}
    </svg>
  );
}

export function CheckoutMock({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {/* Main checkout card */}
      <div className="relative z-10 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl shadow-foreground/10 ring-1 ring-foreground/5">
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-border/70 bg-muted/50 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="size-3 rounded-full bg-foreground/15" />
            <span className="size-3 rounded-full bg-foreground/15" />
            <span className="size-3 rounded-full bg-foreground/15" />
          </div>
          <div className="mx-auto flex items-center gap-1.5 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground">
            <Lock className="size-3" /> pay.pacrau.com
          </div>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3ee3c4] to-[#0a9bb2] text-sm font-semibold text-white">
                BL
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Boutique Lumière
                </p>
                <p className="text-xs text-muted-foreground">Commande #PC-2049</p>
              </div>
            </div>
            <Badge variant="outline" className="h-6 gap-1.5 text-[0.7rem]">
              <span className="size-1.5 rounded-full bg-brand" />
              USDT · TRC-20
            </Badge>
          </div>

          <div className="rounded-xl bg-muted/50 p-4 text-center">
            <p className="text-[0.7rem] uppercase tracking-wider text-muted-foreground">
              Montant à payer
            </p>
            <p className="font-display tabular text-3xl font-semibold text-foreground">
              150,24 <span className="text-brand-strong">USDT</span>
            </p>
            <p className="text-xs text-muted-foreground">≈ 149,00 €</p>
          </div>

          <div className="flex gap-4">
            <div className="shrink-0 rounded-xl border border-border bg-white p-2">
              <QrGlyph className="size-24" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5">
              <div>
                <p className="mb-1 text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                  Adresse de réception
                </p>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5">
                  <span className="truncate font-mono text-xs text-foreground">
                    TQn9…Pay7Zk
                  </span>
                  <Copy className="size-3.5 shrink-0 text-muted-foreground" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> Expire dans{" "}
                <span className="tabular font-medium text-foreground">14:58</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-brand-soft px-3 py-2.5 text-sm font-medium text-brand-strong">
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            Paiement confirmé · 1 confirmation on-chain
          </div>
        </div>
      </div>

      {/* Floating card — received */}
      <div className="absolute -right-4 -top-5 z-20 hidden animate-[pacrau-rise_0.6s_ease-out_both] rounded-xl border border-border/70 bg-card p-3 shadow-xl shadow-foreground/10 sm:block">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand/15 text-brand-strong">
            <Check className="size-4" strokeWidth={3} />
          </span>
          <div>
            <p className="text-xs font-medium text-foreground">Paiement reçu</p>
            <p className="tabular text-sm font-semibold text-brand-strong">
              +150,24 USDT
            </p>
          </div>
        </div>
      </div>

      {/* Floating card — reconciled */}
      <div className="absolute -bottom-6 -left-5 z-20 hidden animate-[pacrau-rise_0.8s_ease-out_both] rounded-xl border border-border/70 bg-card px-3.5 py-2.5 shadow-xl shadow-foreground/10 md:block">
        <p className="text-[0.7rem] text-muted-foreground">Rapprochement auto</p>
        <p className="text-xs font-medium text-foreground">
          Relié à la commande{" "}
          <span className="font-mono text-brand-strong">#PC-2049</span>
        </p>
      </div>
    </div>
  );
}
