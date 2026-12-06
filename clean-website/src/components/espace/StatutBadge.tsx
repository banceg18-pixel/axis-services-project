import type { StatutDemande } from "@/context/demandes";

const styles: Record<StatutDemande, { label: string; cls: string; dot: string }> = {
  recherche: { label: "Recherche d'une équipe", cls: "bg-sunny/20 text-ink", dot: "bg-sunny" },
  confirmee: { label: "Équipe confirmée", cls: "bg-periwinkle/40 text-ink", dot: "bg-periwinkle" },
  terminee: { label: "Terminée", cls: "bg-ink text-cream", dot: "bg-cream" },
  annulee: { label: "Annulée", cls: "bg-ink/8 text-ink/60", dot: "bg-ink/40" },
  remboursee: { label: "Remboursée", cls: "bg-ink/8 text-ink/60", dot: "bg-ink/40" },
};

export default function StatutBadge({ statut }: { statut: StatutDemande }) {
  const s = styles[statut];
  return (
    <span className={`inline-flex items-center gap-2 rounded-pill px-3 py-1.5 text-[13px] font-semibold ${s.cls}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot} ${statut === "recherche" ? "animate-pulse" : ""}`} />
      {s.label}
    </span>
  );
}
