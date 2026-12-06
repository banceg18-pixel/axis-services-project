import { interpolate, useCurrentFrame } from "remotion";
import { spaceDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, exit, fadeUp, move, sec } from "../kit/theme";
import { Badge, Button, Check, Cursor, Label, Panel, Text, Title } from "../kit/ui";

// Video 6 — Customer space and renewal (15 s): the RDP card with its
// countdown, the reminder email, "Renouveler", a duration, the payment, the
// new end date.

export type SpaceProps = typeof spaceDefaults;
export const SPACE_DURATION = sec(15);

const T = { card: sec(0.3), reminder: sec(2.4), renew: sec(4.6), options: sec(5), pick: sec(6.6), pay: sec(8.2), done: sec(8.8) };
const click = (frame: number, at: number) => interpolate(frame, [at, at + 3, at + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export function Space(props: SpaceProps) {
  const frame = useCurrentFrame();
  const reminder = enter(frame, T.reminder, sec(0.8)) * exit(frame, T.renew, sec(0.4));
  const options = enter(frame, T.options, sec(0.8)) * exit(frame, T.done, sec(0.3));
  const done = enter(frame, T.done, sec(0.8));
  const tick = frame < sec(1.6) ? 0 : 1;

  const cursor =
    frame < T.options
      ? { x: move(frame, sec(3.6), sec(0.8), 1350, 610), y: move(frame, sec(3.6), sec(0.8), 820, 610) }
      : frame < T.pay - sec(0.6)
        ? { x: move(frame, sec(5.8), sec(0.6), 610, 1120), y: move(frame, sec(5.8), sec(0.6), 610, 455) }
        : { x: move(frame, sec(7.4), sec(0.6), 1120, 1240), y: move(frame, sec(7.4), sec(0.6), 455, 630) };

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 120, top: 80, ...fadeUp(enter(frame, 0), 30) }}>
        <Label>Espace client</Label>
        <Title size={46} style={{ marginTop: 12 }}>
          {props.headline}
        </Title>
      </div>

      <Panel style={{ left: 120, top: 230, width: 620, height: 470, padding: 40, ...fadeUp(enter(frame, T.card), 60) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <Title size={38}>{props.rdpName}</Title>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 10, height: 10, background: C.periwinkle }} />
              <Text size={20}>{props.city}</Text>
            </div>
          </div>
          <Badge tone="success">{props.active}</Badge>
        </div>
        <div style={{ marginTop: 36, fontFamily: F.mono, fontSize: 20, color: C.muted }}>4 vCPU · 8 Go · 75 Go</div>
        <div style={{ marginTop: 18, fontSize: 24, color: done > 0.5 ? C["success-fg"] : C.ink, fontVariantNumeric: "tabular-nums" }}>{done > 0.5 ? props.newEnd : props.expiresIn[tick]}</div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 40 }}>
          {done > 0.5 ? (
            <div style={{ height: 64, background: C["success-bg"], color: C["success-fg"], display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 21 }}>
              <Check progress={enter(frame, T.done + sec(0.2), sec(0.5))} /> {props.confirmed}
            </div>
          ) : (
            <Button pressed={click(frame, T.renew - 4)}>{props.renew}</Button>
          )}
        </div>
      </Panel>

      {reminder > 0 && (
        <Panel style={{ left: 820, top: 240, width: 620, height: 210, padding: 34, ...fadeUp(reminder, 40) }}>
          <Label>E-mail · RDPFlex</Label>
          <Title size={32} style={{ marginTop: 12 }}>
            {props.reminderTitle}
          </Title>
          <Text size={19} style={{ marginTop: 10 }}>
            {props.reminderBody}
          </Text>
        </Panel>
      )}

      {options > 0 && (
        <Panel style={{ left: 820, top: 230, width: 620, height: 470, padding: 36, ...fadeUp(options, 50) }}>
          <Label>Renouveler {props.rdpName}</Label>
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            {props.durations.map((d, i) => {
              const selected = i === 1 && frame >= T.pick;
              return (
                <div key={d.label} style={{ position: "relative", height: 96, padding: "0 26px", border: `1px solid ${selected ? C.ink : C.line}`, background: selected ? C.surface : "#fff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 22 }}>{d.label}</span>
                  <span style={{ fontSize: 30, fontWeight: 300 }}>{d.price}</span>
                  {selected && <span style={{ position: "absolute", right: 12, top: 12, width: 10, height: 10, background: C.night }} />}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 36, right: 36, bottom: 36 }}>
            <Button pressed={click(frame, T.pay - 4)}>{props.pay}</Button>
          </div>
        </Panel>
      )}

      <Cursor x={cursor.x} y={cursor.y} pressed={click(frame, T.renew - 4) + click(frame, T.pick - 4) + click(frame, T.pay - 4)} opacity={enter(frame, sec(3.4), sec(0.3)) * (1 - done)} />
    </Stage>
  );
}
