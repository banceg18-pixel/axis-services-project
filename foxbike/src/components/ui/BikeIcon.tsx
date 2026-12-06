// Generic bicycle glyph used for subcategory tiles. The source site uses a
// distinct illustration per subtype; we approximate with one consistent
// line-art bike icon since those individual illustrations aren't
// extractable as clean vector assets.
export function BikeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2.2} {...props}>
      <circle cx="14" cy="46" r="10" />
      <circle cx="50" cy="46" r="10" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14 46 24 24h14l12 22M24 24l8 12h18M24 24l-6-8h-6"
      />
      <path strokeLinecap="round" d="M32 36h6l4-8" />
    </svg>
  );
}
