import { ImageResponse } from "next/og";
import { SITE } from "@/data/site";

// Image de partage (Facebook, LinkedIn, WhatsApp, X…) générée au build.
export const alt = `${SITE.name} — ${SITE.tagline}`;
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
          background: "#0B1B17",
          color: "#F2FBF7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: "#12B886",
              color: "#0B1B17",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 700,
            }}
          >
            Q
          </div>
          <div style={{ fontSize: 40, fontWeight: 600 }}>{SITE.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Le crédit conso simple et rapide
          </div>
          <div style={{ fontSize: 30, color: "#C3FAE8", maxWidth: 900 }}>
            Simulation en 2 minutes · 100 % en ligne · Réponse rapide
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#8FB5A8" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#FF6B4A" }} />
          {SITE.tagline}
        </div>
      </div>
    ),
    size,
  );
}
