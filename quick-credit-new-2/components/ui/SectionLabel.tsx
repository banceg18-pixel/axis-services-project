export function SectionLabel({
  children,
  tone = "brand",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "brand" | "light";
  className?: string;
}) {
  const cls =
    tone === "light"
      ? "bg-white/10 text-white"
      : "bg-brand-50 text-brand-700";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold uppercase tracking-wide ${cls} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone === "light" ? "bg-white" : "bg-brand"}`} />
      {children}
    </span>
  );
}
