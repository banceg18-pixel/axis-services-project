// Emblème QuickConso — un disque vert énergique traversé d'un éclair (rapidité du
// crédit). Direction volontairement arrondie et dynamique.
export function LogoMark({
  tone = "brand",
  className,
}: {
  tone?: "brand" | "light";
  className?: string;
}) {
  const disc = tone === "light" ? "#FFFFFF" : "#12B886";
  const bolt = tone === "light" ? "#12B886" : "#FFFFFF";
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      role="img"
      aria-label="QuickConso"
      style={{ width: "auto", height: "100%" }}
    >
      <circle cx="20" cy="20" r="18" fill={disc} />
      <path
        d="M21.8 8.5 L12 22 L18.4 22 L17 31.5 L28 17.5 L21.2 17.5 Z"
        fill={bolt}
      />
    </svg>
  );
}
