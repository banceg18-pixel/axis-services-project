import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, loopOpacity } from "./theme";

// Every video is drawn on a 1600 × 900 stage. Landscape: the stage fills the
// frame. Vertical (social networks): the stage sits in the middle, with the
// headline above and the brand below.

export const STAGE = { width: 1600, height: 900 };

const FONT_FACES = [
  { family: "Geist", file: "fonts/geist-latin.woff2" },
  { family: "Geist", file: "fonts/geist-latin-ext.woff2" },
  { family: "Geist Mono", file: "fonts/geist-mono-latin.woff2" },
  { family: "Geist Mono", file: "fonts/geist-mono-latin-ext.woff2" },
  { family: "Satoshi", file: "fonts/satoshi-500.woff2" },
];

/** Loads the site fonts before the first frame is captured. */
function useFonts() {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    Promise.all(
      FONT_FACES.map(async ({ family, file }) => {
        const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight: "100 900" });
        await face.load();
        document.fonts.add(face);
      }),
    )
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
}

export function LogoMark({ size = 22, tone = "ink" }: { size?: number; tone?: "ink" | "white" }) {
  const stroke = tone === "ink" ? C.ink : "#ffffff";
  const fill = tone === "ink" ? C.surface : C["night-2"];
  return (
    <svg width={size} height={(size * 21) / 22} viewBox="0 0 22 21" overflow="visible">
      <g fill={fill} stroke={stroke} strokeWidth={1.4} strokeLinejoin="round">
        <rect x="0.7" y="1.7" width="14" height="11" rx="1.2" />
        <rect x="7.3" y="8.3" width="14" height="11" rx="1.2" />
      </g>
      <path d="M 11.6 12.4 L 17 12.4 L 17 15.4" fill="none" stroke={stroke} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ size = 28, tone = "ink" }: { size?: number; tone?: "ink" | "white" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.4 }}>
      <LogoMark size={size * 0.85} tone={tone} />
      <span style={{ fontFamily: F.wordmark, fontWeight: 500, fontSize: size, letterSpacing: "-0.02em", color: tone === "ink" ? C.ink : "#fff" }}>RDPFlex</span>
    </div>
  );
}

function Hatch({ opacity = 0.1 }: { opacity?: number }) {
  return (
    <AbsoluteFill
      style={{ backgroundImage: `url(${staticFile("bg-lines.svg")})`, backgroundSize: "31.5px auto", backgroundRepeat: "repeat", opacity }}
    />
  );
}

export function Stage({ children, headline, tone = "light" }: { children: ReactNode; headline?: string; tone?: "light" | "dark" }) {
  useFonts();
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const vertical = height > width;
  const scale = vertical ? width / STAGE.width : Math.min(width / STAGE.width, height / STAGE.height);
  const left = (width - STAGE.width * scale) / 2;
  const top = (height - STAGE.height * scale) / 2;
  const dark = tone === "dark";
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? C.night : C.canvas, fontFamily: F.sans, color: dark ? "#fff" : C.ink }}>
      {!dark && <Hatch />}
      <div style={{ position: "absolute", left, top, width: STAGE.width, height: STAGE.height, transform: `scale(${scale})`, transformOrigin: "top left", opacity: loopOpacity(frame, durationInFrames) }}>
        {children}
      </div>
      {vertical && (
        <>
          <div style={{ position: "absolute", top: 150, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 36 }}>
            <Wordmark size={40} tone={dark ? "white" : "ink"} />
            {headline && <div style={{ fontSize: 76, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{headline}</div>}
          </div>
          <div style={{ position: "absolute", bottom: 140, left: 80, right: 80, fontFamily: F.mono, fontSize: 30, letterSpacing: "0.04em", textTransform: "uppercase", color: dark ? C["white-70"] : C.subtle }}>
            rdpflex.com
          </div>
        </>
      )}
    </AbsoluteFill>
  );
}

/** Still frame used as the poster image (same stage, no animation needed). */
export function PosterImage({ src }: { src: string }) {
  return <Img src={staticFile(src)} />;
}
