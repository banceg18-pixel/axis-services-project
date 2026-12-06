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
          background: "linear-gradient(135deg, #001E40 0%, #012988 100%)",
          color: "#F8FAFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#F8FAFF",
              color: "#012988",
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
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Votre prêt immobilier au meilleur taux
          </div>
          <div style={{ fontSize: 30, color: "#C9D6F2", maxWidth: 900 }}>
            Étude gratuite · Accompagnement de A à Z jusqu&apos;à la signature
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#8697AA" }}>{SITE.tagline}</div>
      </div>
    ),
    size,
  );
}
