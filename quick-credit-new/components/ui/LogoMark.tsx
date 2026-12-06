// QuickConfort emblem — a rounded navy tile holding a house in reserve with a
// single brand-blue doorway. Minimal and symbolic of home + access to ownership.
// Two-tone so it reads on a white header (navy tile) and over the dark hero
// (white tile). The blue door is the constant brand accent.

export function LogoMark({
  tone = "navy",
  className,
}: {
  tone?: "navy" | "white";
  className?: string;
}) {
  const tile = tone === "white" ? "#FFFFFF" : "#001E40";
  const house = tone === "white" ? "#001E40" : "#FFFFFF";
  const door = "#012988";

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="QuickConfort"
      style={{ width: "auto", height: "100%" }}
    >
      <rect x="4" y="4" width="56" height="56" rx="16" fill={tile} />
      <path d="M15.5 33.2 L32 17.5 L48.5 33.2 Z" fill={house} />
      <path d="M21 32.5 L43 32.5 L43 47 L21 47 Z" fill={house} />
      <rect x="28.4" y="37.4" width="7.2" height="9.6" rx="2.3" fill={door} />
    </svg>
  );
}
