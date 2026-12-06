import Link from "next/link";

/**
 * KPI tile (dataviz skill: label in sentence case, value in the site sans with
 * proportional figures, optional detail line). Square, hairline frame.
 */
export function StatTile({ label, value, detail, href }: { label: string; value: string | number; detail?: string; href?: string }) {
  const body = (
    <>
      <span className="type-caption text-subtle">{label}</span>
      <span className="font-sans text-[32px] leading-none font-light tracking-[-0.03em] text-ink">{value}</span>
      {detail && <span className="type-caption text-subtle">{detail}</span>}
    </>
  );
  const className = "flex flex-col gap-3 border-[0.5px] border-line bg-white p-5";
  return href ? (
    <Link href={href} className={`${className} transition-colors hover:bg-surface-2`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
