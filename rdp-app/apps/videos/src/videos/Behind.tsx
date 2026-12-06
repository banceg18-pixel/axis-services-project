import { interpolate, useCurrentFrame } from "remotion";
import { behindDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, fadeUp, sec } from "../kit/theme";
import { Check, Label } from "../kit/ui";

// Video 7 — Behind the scenes (24 s), on the night background of the site's
// closing banner: the order arrives, the platform picks an infrastructure,
// creates and checks the server, sends the access; the team watches and
// answers. No provider name, no figure that Chris has not validated.

export type BehindProps = typeof behindDefaults;
export const BEHIND_DURATION = sec(24);

const STEP_EVERY = sec(2.6);
const FIRST = sec(1);
const LINE = "rgba(255,255,255,0.14)";

export function Behind(props: BehindProps) {
  const frame = useCurrentFrame();
  const at = (i: number) => FIRST + i * STEP_EVERY;
  const active = Math.min(props.steps.length - 1, Math.max(0, Math.floor((frame - FIRST) / STEP_EVERY)));
  const doneAll = frame >= at(props.steps.length);
  const chosen = 1;
  const watch = enter(frame, sec(15.2), sec(1));
  const reply = enter(frame, sec(18.5), sec(0.8));
  const dash = -frame * 0.8;

  return (
    <Stage headline={props.headline} tone="dark">
      <div style={{ position: "absolute", left: 110, top: 80, ...fadeUp(enter(frame, 0), 30) }}>
        <Label color={C["white-70"]}>RDPFlex</Label>
        <div style={{ marginTop: 12, fontSize: 48, fontWeight: 300, letterSpacing: "-0.03em", color: "#fff" }}>{props.headline}</div>
      </div>

      {/* Pipeline */}
      <div style={{ position: "absolute", left: 110, top: 220, width: 620 }}>
        <svg width={4} height={4 * 112} style={{ position: "absolute", left: 18, top: 40 }}>
          <line x1={2} y1={0} x2={2} y2={4 * 112} stroke={LINE} strokeWidth={2} strokeDasharray="6 8" strokeDashoffset={dash} />
        </svg>
        {props.steps.map((s, i) => {
          const visible = enter(frame, at(i), sec(0.8));
          const done = frame >= at(i + 1) || doneAll;
          const isActive = i === active && !doneAll;
          return (
            <div key={s.title} style={{ position: "relative", height: 112, display: "flex", gap: 24, ...fadeUp(visible, 24) }}>
              <div style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: isActive ? "#fff" : C["night-2"], border: `1px solid ${done ? "#fff" : LINE}`, fontFamily: F.mono, fontSize: 15, color: isActive ? C.night : "#fff" }}>
                {done ? <Check size={22} color="#fff" /> : String(i + 1).padStart(2, "0")}
              </div>
              <div>
                <div style={{ fontSize: 26, color: "#fff" }}>{s.title}</div>
                <div style={{ marginTop: 6, fontSize: 18, color: C["white-70"] }}>{s.detail}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right side: infrastructure choice, then monitoring and support. */}
      <div style={{ position: "absolute", left: 820, top: 230, width: 680, height: 560 }}>
        <div style={{ ...fadeUp(enter(frame, at(1), sec(0.8)), 40), opacity: enter(frame, at(1), sec(0.8)) * (1 - watch) }}>
          <Label color={C["white-70"]}>Ville choisie · disponibilité · coût · délai</Label>
          <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            {props.options.map((name, i) => {
              const pick = i === chosen && frame >= at(2) - sec(0.4);
              return (
                <div key={name} style={{ height: 96, display: "flex", alignItems: "center", gap: 20, padding: "0 26px", border: `1px solid ${pick ? C.periwinkle : LINE}`, background: pick ? "rgba(122,122,235,0.12)" : "transparent", ...fadeUp(enter(frame, at(1) + sec(0.2) + sec(0.1) * i), 20) }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {[0, 1, 2].map((r) => (
                      <span key={r} style={{ width: 44, height: 9, border: "1.5px solid rgba(255,255,255,0.7)" }} />
                    ))}
                  </div>
                  <span style={{ fontSize: 22, color: "#fff" }}>{name}</span>
                  {pick && (
                    <span style={{ marginLeft: "auto" }}>
                      <Check size={26} color={C.periwinkle} progress={enter(frame, at(2) - sec(0.4), sec(0.5))} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 26, height: 6, background: LINE }}>
            <div style={{ height: 6, width: `${interpolate(frame, [at(2), at(4)], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`, background: "#fff" }} />
          </div>
        </div>

        {watch > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: watch }}>
            <Label color={C["white-70"]}>{props.monitoring}</Label>
            <svg width={680} height={220} style={{ marginTop: 22 }}>
              {[0, 1, 2, 3].map((r) => (
                <line key={r} x1={0} x2={680} y1={20 + r * 60} y2={20 + r * 60} stroke={LINE} strokeWidth={1} />
              ))}
              <polyline
                fill="none"
                stroke={C.periwinkle}
                strokeWidth={2}
                points={Array.from({ length: 35 }, (_, k) => {
                  const x = k * 20;
                  const y = 120 + Math.sin((k + frame / 6) / 2.4) * 22 + Math.sin((k + frame / 9) / 1.3) * 9;
                  return `${x},${y}`;
                }).join(" ")}
              />
            </svg>
            <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ alignSelf: "flex-start", maxWidth: 520, padding: "16px 20px", border: `1px solid ${LINE}`, fontSize: 20, color: "#fff" }}>{props.support}</div>
              <div style={{ alignSelf: "flex-end", maxWidth: 520, padding: "16px 20px", background: "#fff", color: C.ink, fontSize: 20, ...fadeUp(reply, 20) }}>{props.supportReply}</div>
            </div>
          </div>
        )}
      </div>
    </Stage>
  );
}
