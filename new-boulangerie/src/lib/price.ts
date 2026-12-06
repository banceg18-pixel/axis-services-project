// F CFA, no decimals, French thousands separator (« 1 000 F »). Shared by server and client components.
export const formatPrice = (n: number) => Math.round(n).toLocaleString("fr-FR") + " F";
