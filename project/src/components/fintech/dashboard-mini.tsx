import { Sparkline } from "./sparkline";

/** Compact dashboard chrome used inside the nav promo card. Original mock UI. */
export function DashboardMini() {
  const cards = [
    { label: "Balance", value: "$3,543", color: "var(--brand-blue-light)", seed: 2 },
    { label: "Income", value: "$1,543", color: "#6ee7a8", seed: 5 },
  ];
  return (
    <div className="rounded-lg bg-white/95 p-2 text-[var(--ink)]">
      <div className="flex items-center gap-1 border-b border-black/5 px-1 pb-1.5">
        <span className="size-1.5 rounded-full bg-black/15" />
        <span className="size-1.5 rounded-full bg-black/15" />
        <span className="size-1.5 rounded-full bg-black/15" />
        <span className="ml-2 text-[0.5rem] text-black/40">fuse.com/dashboard</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5 pt-2">
        {cards.map((c) => (
          <div key={c.label} className="rounded-md border border-black/5 bg-white p-1.5">
            <p className="text-[0.5rem] text-black/50">{c.label}</p>
            <p className="text-[0.7rem] font-semibold">{c.value}</p>
            <Sparkline color={c.color} seed={c.seed} width={62} height={14} />
          </div>
        ))}
      </div>
    </div>
  );
}
