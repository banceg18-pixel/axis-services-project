import { ImageResponse } from "next/og";
import { brand } from "@/data/site";

// Social sharing image (Facebook, LinkedIn, WhatsApp, X…) generated at build.
export const alt = `${brand.name} — Modern Bicycle Store`;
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
          background: "#0A0A0A",
          color: "#F7F7F7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 600 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: "#FFC300" }} />
          {brand.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1.03, letterSpacing: -2 }}>
            Built for Speed, Designed for Comfort
          </div>
          <div style={{ fontSize: 30, color: "#9A9A9A", maxWidth: 900 }}>
            Premium bikes and expert gear for your next ride.
          </div>
        </div>
        <div style={{ display: "flex", height: 10, width: 220, borderRadius: 5, background: "#FFC300" }} />
      </div>
    ),
    size,
  );
}
