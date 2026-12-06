import { clsx } from 'clsx';

/**
 * Icône gwk-icons (police d'icônes du site source).
 * `name` = suffixe de la classe gico-* (ex. "phone", "cart", "chevron-down").
 * aria-hidden par défaut (décorative). Fournir `label` pour une icône signifiante.
 */
export function Icon({
  name,
  label,
  className,
  size,
}: {
  name: string;
  label?: string;
  className?: string;
  size?: number | string;
}) {
  return (
    <span
      className={clsx(`gico-${name}`, className)}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      style={size ? { fontSize: typeof size === 'number' ? `${size}px` : size } : undefined}
    />
  );
}

export default Icon;
