import { ImageResponse } from "next/og";

// Image de partage (Facebook, LinkedIn, WhatsApp, X…) générée au build.
export const alt = "Sparkles — Nettoyage à domicile par des équipes vérifiées";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#FDF8F1",
          color: "#0D1526",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
          <svg width="52" height="52" viewBox="0 0 64 64">
            <path
              d="M32 4c2 14 12 24 28 28-16 4-26 14-28 28-2-14-12-24-28-28 16-4 26-14 28-28Z"
              fill="#FFCD32"
            />
          </svg>
          Sparkles
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 78, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Le ménage à domicile, par des équipes vérifiées
          </div>
          <div style={{ fontSize: 30, color: "#243047", maxWidth: 900 }}>
            Devis en ligne · Paiement sécurisé · Partout en France
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ height: 14, width: 120, borderRadius: 7, background: "#B6CBF9" }} />
          <div style={{ height: 14, width: 120, borderRadius: 7, background: "#DCC9F9" }} />
          <div style={{ height: 14, width: 120, borderRadius: 7, background: "#FFCD32" }} />
        </div>
      </div>
    ),
    size,
  );
}
