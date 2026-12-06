export function SectionLabel({
  children,
  tone = "navy",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "navy" | "white";
  className?: string;
}) {
  const color = tone === "white" ? "text-white" : "text-navy";
  const rule = tone === "white" ? "bg-white/50" : "bg-navy/40";
  return (
    <span className={`inline-flex items-center gap-3 text-[16px] font-medium capitalize ${color} ${className}`}>
      <span className={`h-px w-7 ${rule}`} aria-hidden />
      {children}
    </span>
  );
}
