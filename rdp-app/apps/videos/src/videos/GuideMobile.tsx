import { interpolate, useCurrentFrame } from "remotion";
import { guideMobileDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, exit, fadeUp, sec } from "../kit/theme";
import { Label, RemoteDesktop, StepMarker, Title, typed } from "../kit/ui";

// Video 5b — Connection guide, Mac, iPhone, iPad and Android (16 s): the free
// Windows App from Microsoft, shown as a generic phone and app (no brand
// logo): add a PC with the IP address, sign in, the desktop appears.

export type GuideMobileProps = typeof guideMobileDefaults;

const T = { phone: sec(0.3), plus: sec(2), form: sec(2.6), type: sec(3.3), add: sec(5.6), tile: sec(6), tap: sec(7.6), creds: sec(8), user: sec(8.6), pass: sec(9.8), go: sec(11), desktop: sec(11.5) };
const tap = (frame: number, at: number) => interpolate(frame, [at, at + 4, at + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const PHONE = { left: 760, top: 110, width: 400, height: 760 };

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 14, color: C.subtle }}>{label}</div>
      <div style={{ marginTop: 6, height: 44, border: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 12px", fontFamily: F.mono, fontSize: 16 }}>{value}</div>
    </div>
  );
}

export function GuideMobile(props: GuideMobileProps) {
  const frame = useCurrentFrame();
  const step = frame < T.form ? 0 : frame < T.creds ? 1 : frame < T.desktop ? 2 : 3;
  const form = enter(frame, T.form, sec(0.6)) * exit(frame, T.add + 6, sec(0.3));
  const creds = enter(frame, T.creds, sec(0.5)) * exit(frame, T.desktop, sec(0.3));
  const tile = enter(frame, T.tile, sec(0.6));
  const desktop = enter(frame, T.desktop, sec(1));
  const touch = (at: number, x: number, y: number) => {
    const p = tap(frame, at);
    return p > 0 ? <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, border: `2px solid ${C.periwinkle}`, background: "rgba(122,122,235,0.15)", opacity: p, transform: `scale(${0.7 + p * 0.3})` }} /> : null;
  };

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 120, top: 80, display: "flex", flexDirection: "column", gap: 14, opacity: enter(frame, 0) }}>
        <Label>Guide de connexion · Mac, iPhone, iPad, Android</Label>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <StepMarker n={step + 1} state="active" />
          <Title size={40}>{props.captions[step]}</Title>
        </div>
      </div>

      <div style={{ position: "absolute", ...PHONE, background: C.night, padding: 14, ...fadeUp(enter(frame, T.phone, sec(1.2)), 60) }}>
        <div style={{ position: "relative", width: "100%", height: "100%", background: "#fff", overflow: "hidden" }}>
          <div style={{ height: 60, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px" }}>
            <span style={{ fontSize: 20, color: C.ink }}>{props.appName}</span>
            <span style={{ width: 32, height: 32, border: `1.5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>+</span>
          </div>
          {touch(T.plus, 336, 30)}

          {tile > 0 && (
            <div style={{ margin: 18, height: 130, border: `1px solid ${C.ink}`, background: C.surface, padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between", ...fadeUp(tile, 20) }}>
              <span style={{ width: 54, height: 38, background: `linear-gradient(135deg, ${C.badge}, ${C.night})` }} />
              <span style={{ fontFamily: F.mono, fontSize: 16 }}>{props.ip}</span>
            </div>
          )}
          {touch(T.tap, 170, 145)}

          {form > 0 && (
            <div style={{ position: "absolute", inset: 0, top: 60, background: "#fff", padding: 22, opacity: form }}>
              <div style={{ fontSize: 20, color: C.ink }}>{props.addPc}</div>
              <Field label={props.pcName} value={typed(props.ip, frame, T.type, 12)} />
              <div style={{ marginTop: 24, height: 50, background: C.night, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 15, textTransform: "uppercase", letterSpacing: "0.04em" }}>{props.save}</div>
              {touch(T.add, 180, 230)}
            </div>
          )}

          {creds > 0 && (
            <div style={{ position: "absolute", inset: 0, top: 60, background: "#fff", padding: 22, opacity: creds }}>
              <div style={{ fontSize: 20, color: C.ink }}>{props.ip}</div>
              <Field label={props.userLabel} value={typed(props.username, frame, T.user, 14)} />
              <Field label={props.passwordLabel} value={"•".repeat(Math.min(14, Math.max(0, Math.floor((frame - T.pass) / 2))))} />
              <div style={{ marginTop: 24, height: 50, background: C.night, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 15, textTransform: "uppercase", letterSpacing: "0.04em" }}>{props.connect}</div>
              {touch(T.go, 180, 330)}
            </div>
          )}

          {desktop > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: desktop }}>
              <RemoteDesktop width={372} height={732} ip={props.ip} reveal={enter(frame, T.desktop + sec(0.3), sec(1))} />
            </div>
          )}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1240, top: 330, width: 300, display: "flex", flexDirection: "column", gap: 16, ...fadeUp(enter(frame, sec(0.8)), 30) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Neutral screen icon: no brand logo. */}
          <svg width="30" height="26" viewBox="0 0 30 26">
            <rect x="1" y="1" width="28" height="18" fill="none" stroke={C.ink} strokeWidth="1.6" />
            <path d="M10 25 H20 M15 19 V25" stroke={C.ink} strokeWidth="1.6" />
          </svg>
          <span style={{ fontSize: 22, color: C.ink }}>{props.appName}</span>
        </div>
        <div style={{ fontSize: 19, lineHeight: 1.5, color: C.muted }}>Application gratuite de Microsoft, sur l'App Store et Google Play.</div>
      </div>
    </Stage>
  );
}
