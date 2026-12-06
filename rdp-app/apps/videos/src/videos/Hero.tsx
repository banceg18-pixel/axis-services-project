import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { heroDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, fadeUp, move, sec, stagger } from "../kit/theme";
import { Badge, Button, Check, Cursor, Label, MarchingBorder, Panel, RemoteDesktop, StepMarker, Text, Title } from "../kit/ui";
import { WorldMap } from "../kit/WorldMap";

// Video 1 — Hero (16 s): a city lights up on the map, the configuration
// card, the payment, the "RDP ready" email, then the Remote Desktop window
// opens on a Windows desktop (docs/RDPFLEX_SPEC.md §10).

export type HeroProps = typeof heroDefaults;
export const HERO_DURATION = sec(16);

const T = {
  map: 0,
  city: sec(1),
  config: sec(3),
  pay: sec(5.5),
  cursorIn: sec(6),
  press: sec(7.2),
  paid: sec(7.5),
  email: sec(9),
  window: sec(11),
};

const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

/** Entrance style combined with the staging fade (content stepping back). */
const withBack = (style: CSSProperties, back: number): CSSProperties => ({ ...style, opacity: Number(style.opacity ?? 1) * back });

export function Hero(props: HeroProps) {
  const frame = useCurrentFrame();
  const cityIndex = Math.max(0, props.cities.findIndex((c) => c.name === props.city));
  const pulse = (frame % 60) / 60;
  const step = frame < T.config ? 0 : frame < T.pay ? 1 : frame < T.window ? 2 : 3;

  // Staging: once the email arrives the earlier content steps back.
  const back = 1 - 0.7 * enter(frame, T.email, sec(0.8));
  const grow = enter(frame, T.window, sec(1.1));
  const win = {
    left: lerp(grow, 1040, 220),
    top: lerp(grow, 40, 80),
    width: lerp(grow, 480, 1160),
    height: lerp(grow, 150, 700),
  };

  const cursorX = move(frame, T.cursorIn, sec(1), 1420, 1265);
  const cursorY = move(frame, T.cursorIn, sec(1), 880, 652);
  const pressed = interpolate(frame, [T.press, T.press + 3, T.press + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const paid = enter(frame, T.paid, sec(0.6));

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 60, top: 140, width: 860, height: 460, ...withBack(fadeUp(enter(frame, T.map, sec(1.3)), 60), back) }}>
        <WorldMap width={860} height={460} cities={props.cities} lit={(i) => (i === cityIndex ? enter(frame, T.city, sec(0.8)) : 0.15)} pulse={pulse} showLabels={false} />
        <div style={{ position: "absolute", left: 0, bottom: -70, display: "flex", alignItems: "center", gap: 14, ...fadeUp(enter(frame, T.city, sec(0.8)), 20) }}>
          <span style={{ width: 12, height: 12, background: C.periwinkle }} />
          <Title size={30}>{props.city}</Title>
        </div>
      </div>

      <Panel style={{ left: 980, top: 110, width: 540, height: 330, padding: 36, ...withBack(fadeUp(enter(frame, T.config), 60), back) }}>
        <MarchingBorder width={540} height={330} style={{ left: -1, top: -1, opacity: 0.6 * (1 - enter(frame, T.pay, sec(0.6))) }} />
        <Label>Configuration</Label>
        <Title size={38} style={{ marginTop: 14 }}>
          {props.offer}
        </Title>
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
          {props.resources.map((r, i) => (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 12, ...fadeUp(enter(frame, T.config + sec(0.3) + stagger(i, 0.075)), 16) }}>
              <span style={{ width: 6, height: 6, background: C.night }} />
              <Text size={21}>{r}</Text>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 36, top: 36, ...fadeUp(enter(frame, T.config + sec(0.6)), 10) }}>
          <Badge tone="info">{props.duration}</Badge>
        </div>
      </Panel>

      <Panel style={{ left: 980, top: 470, width: 540, height: 240, padding: 36, ...withBack(fadeUp(enter(frame, T.pay), 60), back) }}>
        <Label>Total · {props.duration}</Label>
        <Title size={56} style={{ marginTop: 10 }}>
          {props.price}
        </Title>
        <div style={{ position: "absolute", left: 36, right: 36, bottom: 36 }}>
          {paid < 0.5 ? (
            <Button pressed={pressed}>Payer {props.price}</Button>
          ) : (
            <div style={{ height: 64, background: C["success-bg"], color: C["success-fg"], display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 20 }}>
              <Check progress={enter(frame, T.paid + sec(0.2), sec(0.5))} />
              {props.paid}
            </div>
          )}
        </div>
      </Panel>

      <Cursor x={cursorX} y={cursorY} pressed={pressed} opacity={enter(frame, T.cursorIn, sec(0.4)) * (1 - enter(frame, T.email, sec(0.4)))} />

      {/* "RDP ready" email that becomes the Remote Desktop window. */}
      {frame >= T.email && (
        <Panel style={{ left: win.left, top: win.top, width: win.width, height: win.height, overflow: "hidden", ...fadeUp(enter(frame, T.email, sec(0.9)), 40), boxShadow: "0 40px 90px -40px rgba(7,10,17,0.45)" }}>
          {grow < 0.35 ? (
            <div style={{ padding: 28, opacity: 1 - grow * 2.5 }}>
              <Label>E-mail · RDPFlex</Label>
              <Title size={30} style={{ marginTop: 10 }}>
                {props.emailTitle}
              </Title>
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 18, color: C.muted }}>
                {props.ip} · {props.username}
              </div>
            </div>
          ) : (
            <RemoteDesktop width={win.width} height={win.height} ip={props.ip} reveal={enter(frame, T.window + sec(0.5), sec(1.2))} />
          )}
        </Panel>
      )}

      <div style={{ position: "absolute", left: 60, bottom: 40, display: "flex", alignItems: "center", gap: 16, opacity: enter(frame, sec(0.4)) }}>
        {props.captions.map((caption, i) => (
          <div key={caption} style={{ display: "flex", alignItems: "center", gap: 10, opacity: i === step ? 1 : 0.45 }}>
            <StepMarker n={i + 1} state={i < step ? "done" : i === step ? "active" : "todo"} />
            <span style={{ fontSize: 18, color: C.ink }}>{caption}</span>
            {i < props.captions.length - 1 && <span style={{ width: 24, height: 1, background: C.line, marginLeft: 6 }} />}
          </div>
        ))}
      </div>
    </Stage>
  );
}
