// Confirmed from the original CSS media queries (reference/css/*.css). Mirrors --bp-* in tokens.css.
export const BP = { tablet: 810, desktop: 1200 } as const;
export const MQ = {
  desktop: `(min-width: ${BP.desktop}px)`,
  tablet: `(min-width: ${BP.tablet}px) and (max-width: ${BP.desktop - 0.02}px)`,
  phone: `(max-width: ${BP.tablet - 0.02}px)`,
} as const;
