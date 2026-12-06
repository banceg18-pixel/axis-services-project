import { ImageResponse } from "next/og";

// Image de partage (Facebook, LinkedIn, WhatsApp, X…) générée au build.
export const alt = "Simon Transit — Conteneurs maritimes et de stockage";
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
          background: "#121212",
          color: "#f5f5f9",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700, letterSpacing: 2 }}>
          <div style={{ display: "flex", width: 56, height: 40, border: "5px solid #e9021e", borderRadius: 4 }} />
          SIMON TRANSIT
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 78, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>
            Conteneurs maritimes et de stockage
          </div>
          <div style={{ fontSize: 30, color: "#d3d3dd", maxWidth: 940 }}>
            Vente et location · Livrés et posés partout en France · Devis ferme sous 24 h
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ display: "flex", height: 16, width: 90, background: i % 2 ? "#e9021e" : "#2a2928" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
