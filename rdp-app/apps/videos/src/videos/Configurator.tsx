import { interpolate, useCurrentFrame } from "remotion";
import { configuratorDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, easeInOut, enter, fadeUp, sec, stagger } from "../kit/theme";
import { Label, MarchingBorder, Panel, Title } from "../kit/ui";

// Video 3 — Configurator (12 s): processors, memory and storage sliders move
// through a few combinations; the price follows each change.

export type ConfiguratorProps = typeof configuratorDefaults;
export const CONFIGURATOR_DURATION = sec(12);

const STEP = sec(2.6);
const FIRST = sec(1.2);

export function Configurator(props: ConfiguratorProps) {
  const frame = useCurrentFrame();
  const states = props.states;
  // Index of the current combination, eased between two combinations.
  const t = Math.max(0, (frame - FIRST) / STEP);
  const i = Math.min(states.length - 1, Math.floor(t));
  const local = Math.min(1, (t - i) / 0.45);
  const eased = easeInOut(Math.max(0, local));
  const from = states[i];
  const to = states[Math.min(states.length - 1, i + 1)];
  const value = (key: "vcpu" | "ram" | "disk") => (i >= states.length - 1 ? to[key] : from[key] + (to[key] - from[key]) * (frame < FIRST ? 0 : eased));
  const shown = local >= 0.5 && frame >= FIRST ? to : from;

  const sliders = [
    { key: "vcpu" as const, label: props.labels.cpu, unit: "vCPU", max: props.max.vcpu },
    { key: "ram" as const, label: props.labels.ram, unit: "Go", max: props.max.ram },
    { key: "disk" as const, label: props.labels.disk, unit: "Go", max: props.max.disk },
  ];
  const priceFlash = interpolate(local, [0.45, 0.5, 0.9], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 120, top: 100, ...fadeUp(enter(frame, 0), 30) }}>
        <Label>Configuration libre</Label>
        <Title size={48} style={{ marginTop: 12 }}>
          {props.headline}
        </Title>
      </div>
      <Panel style={{ left: 120, top: 270, width: 860, height: 500, padding: 48, ...fadeUp(enter(frame, sec(0.3)), 60) }}>
        {sliders.map((s, k) => {
          const v = value(s.key);
          const ratio = Math.log2(v) / Math.log2(s.max);
          return (
            <div key={s.key} style={{ marginBottom: 54, ...fadeUp(enter(frame, sec(0.5) + stagger(k)), 20) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 22, color: C.ink }}>{s.label}</span>
                <span style={{ fontFamily: F.mono, fontSize: 24, color: C.ink }}>
                  {shown[s.key]} {s.unit}
                </span>
              </div>
              <div style={{ position: "relative", marginTop: 20, height: 4, background: C.line }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: 4, width: `${ratio * 100}%`, background: C.night }} />
                <div style={{ position: "absolute", top: -12, left: `calc(${ratio * 100}% - 14px)`, width: 28, height: 28, background: "#fff", border: `2px solid ${C.night}` }} />
              </div>
            </div>
          );
        })}
      </Panel>
      <Panel style={{ left: 1020, top: 270, width: 460, height: 500, padding: 44, background: C.surface, ...fadeUp(enter(frame, sec(0.6)), 60) }}>
        <MarchingBorder width={460} height={500} style={{ left: -1, top: -1, opacity: 0.5 }} />
        <Label>{props.labels.total}</Label>
        <div style={{ marginTop: 26, fontSize: 72, fontWeight: 300, letterSpacing: "-0.04em", color: C.ink, transform: `translateY(${priceFlash * -6}px)`, opacity: 1 - priceFlash * 0.4 }}>{shown.price}</div>
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 12, fontSize: 20, color: C.muted }}>
          <span>
            {shown.vcpu} vCPU · {shown.ram} Go · {shown.disk} Go
          </span>
          <span>Windows Server 2022</span>
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 44, height: 64, background: C.night, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 18, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          Continuer
        </div>
      </Panel>
    </Stage>
  );
}
