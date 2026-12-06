import { iconDefs, type IconDef, type IconName } from "./icon-defs";

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  title?: string;
};

/** Line icon rendered from the reference site's vector set (24×24 grid). */
export function Icon({ name, size = 24, className, strokeWidth = 1.5, title }: IconProps) {
  const def: IconDef = iconDefs[name];
  return (
    <svg
      viewBox={def.viewBox}
      width={size}
      height={size}
      className={className}
      fill="none"
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {def.paths.map((p, i) =>
        p.stroke ? (
          <path
            key={i}
            d={p.d}
            transform={p.transform}
            fill="none"
            stroke="currentColor"
            strokeWidth={p.sw ?? strokeWidth}
            strokeLinecap={p.cap}
            strokeLinejoin={p.join}
          />
        ) : (
          <path key={i} d={p.d} transform={p.transform} fill="currentColor" />
        ),
      )}
    </svg>
  );
}
