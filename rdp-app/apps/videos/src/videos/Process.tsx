import { interpolate, Sequence, useCurrentFrame } from "remotion";
import { processDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, exit, fadeUp, move, sec, stagger } from "../kit/theme";
import { Badge, Button, Check, Cursor, InputField, Label, MarchingBorder, Panel, RemoteDesktop, StepMarker, Text, Title, typed } from "../kit/ui";

// Video 2 — How it works (20 s): four self-contained 5-second scenes, synced
// with the four steps of the site's section. Each scene fades in and out, so
// it also loops alone (scripts/render-all.mjs cuts process-1 … process-4).

export type ProcessProps = typeof processDefaults;
export const PROCESS_SEGMENT = sec(5);
export const PROCESS_DURATION = PROCESS_SEGMENT * 4;

function Header({ index, title }: { index: number; title: string }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 120, top: 90, display: "flex", alignItems: "center", gap: 18, ...fadeUp(enter(frame, 0, sec(0.8)), 24) }}>
      <StepMarker n={index + 1} state="active" />
      <Title size={40}>{title}</Title>
    </div>
  );
}

/** Each scene fades in and out within its own 5 seconds. */
function useSceneOpacity() {
  const frame = useCurrentFrame();
  return Math.min(enter(frame, 0, sec(0.4)), exit(frame, PROCESS_SEGMENT - sec(0.4), sec(0.4)));
}

const pulse = (frame: number, at: number) => interpolate(frame, [at, at + 3, at + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

function ChooseOffer({ p }: { p: ProcessProps }) {
  const frame = useCurrentFrame();
  const selectAt = sec(2.6);
  const cursorX = move(frame, sec(1.4), sec(1), 1450, 815);
  const cursorY = move(frame, sec(1.4), sec(1), 800, 560);
  return (
    <div style={{ opacity: useSceneOpacity() }}>
      <Header index={0} title={p.steps[0]} />
      {p.offers.map((offer, i) => {
        const selected = i === 1 && frame >= selectAt;
        return (
          <Panel key={offer.name} style={{ left: 120 + i * 470, top: 250, width: 430, height: 380, padding: 36, border: `1px solid ${selected ? C.ink : C.line}`, background: selected ? C.surface : "#fff", ...fadeUp(enter(frame, sec(0.3) + stagger(i)), 50) }}>
            {selected && <span style={{ position: "absolute", right: 22, top: 22, width: 12, height: 12, background: C.night }} />}
            {i === 1 && <Badge tone="info">Recommandé</Badge>}
            <Title size={40} style={{ marginTop: i === 1 ? 18 : 52 }}>
              {offer.name}
            </Title>
            <Text size={20} style={{ marginTop: 14 }}>
              {offer.detail}
            </Text>
            <div style={{ position: "absolute", left: 36, bottom: 36, fontSize: 26, color: C.ink }}>{offer.price}</div>
          </Panel>
        );
      })}
      <Cursor x={cursorX} y={cursorY} pressed={pulse(frame, selectAt - 4)} opacity={enter(frame, sec(1.2), sec(0.3))} />
    </div>
  );
}

function CityDuration({ p }: { p: ProcessProps }) {
  const frame = useCurrentFrame();
  const cityAt = sec(1.6);
  const durationAt = sec(3);
  return (
    <div style={{ opacity: useSceneOpacity() }}>
      <Header index={1} title={p.steps[1]} />
      <div style={{ position: "absolute", left: 120, top: 230, display: "flex", gap: 14 }}>
        {p.cities.map((city, i) => {
          const selected = i === 0 && frame >= cityAt;
          return (
            <div
              key={city}
              style={{ padding: "16px 26px", fontSize: 22, border: `1px solid ${selected ? C.ink : C.line}`, background: selected ? C.surface : "#fff", display: "flex", alignItems: "center", gap: 12, ...fadeUp(enter(frame, sec(0.3) + stagger(i, 0.075)), 30) }}
            >
              <span style={{ width: 10, height: 10, background: selected ? C.periwinkle : C.line }} />
              {city}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 120, top: 360, display: "flex", gap: 20 }}>
        {p.durations.map((d, i) => {
          const selected = i === 1 && frame >= durationAt;
          return (
            <Panel key={d.label} style={{ position: "relative", width: 360, height: 170, padding: 30, border: `1px solid ${selected ? C.ink : C.line}`, background: selected ? C.surface : "#fff", ...fadeUp(enter(frame, sec(0.9) + stagger(i)), 40) }}>
              {selected && <span style={{ position: "absolute", right: 20, top: 20, width: 12, height: 12, background: C.night }} />}
              <Text size={22} color={C.ink}>
                {d.label}
              </Text>
              <Title size={44} style={{ marginTop: 26 }}>
                {d.price}
              </Title>
            </Panel>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 120, top: 600, ...fadeUp(enter(frame, durationAt + sec(0.3)), 20) }}>
        <Label>Prix et date de fin affichés avant le paiement</Label>
      </div>
      <Cursor x={move(frame, sec(1), sec(0.6), 1300, 190) + move(frame, sec(2.3), sec(0.6), 0, 560)} y={move(frame, sec(1), sec(0.6), 760, 262) + move(frame, sec(2.3), sec(0.6), 0, 190)} pressed={pulse(frame, cityAt - 4) + pulse(frame, durationAt - 4)} opacity={enter(frame, sec(0.8), sec(0.3))} />
    </div>
  );
}

function Pay({ p }: { p: ProcessProps }) {
  const frame = useCurrentFrame();
  const pressAt = sec(2.4);
  const paid = enter(frame, sec(2.7), sec(0.5));
  return (
    <div style={{ opacity: useSceneOpacity() }}>
      <Header index={2} title={p.steps[2]} />
      <Panel style={{ left: 420, top: 220, width: 760, height: 470, padding: 48, ...fadeUp(enter(frame, sec(0.3)), 60) }}>
        <MarchingBorder width={760} height={470} style={{ left: -1, top: -1, opacity: 0.5 }} />
        <Label>Paiement sécurisé</Label>
        <Title size={64} style={{ marginTop: 18 }}>
          {p.price}
        </Title>
        <div style={{ marginTop: 34, display: "flex", gap: 14 }}>
          {["Carte bancaire", "USDC"].map((m, i) => (
            <div key={m} style={{ padding: "14px 22px", border: `1px solid ${i === 0 ? C.ink : C.line}`, background: i === 0 ? C.surface : "#fff", fontSize: 20 }}>
              {m}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 48, right: 48, bottom: 48 }}>
          {paid < 0.5 ? (
            <Button pressed={pulse(frame, pressAt)}>Payer {p.price}</Button>
          ) : (
            <div style={{ height: 64, background: C["success-bg"], color: C["success-fg"], display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 21 }}>
              <Check progress={enter(frame, sec(2.9), sec(0.5))} /> Paiement confirmé
            </div>
          )}
        </div>
      </Panel>
      <Cursor x={move(frame, sec(1.2), sec(0.9), 1400, 820)} y={move(frame, sec(1.2), sec(0.9), 840, 628)} pressed={pulse(frame, pressAt)} opacity={enter(frame, sec(1), sec(0.3)) * (1 - paid)} />
    </div>
  );
}

function Connect({ p }: { p: ProcessProps }) {
  const frame = useCurrentFrame();
  const openAt = sec(2.4);
  const grow = enter(frame, openAt, sec(0.9));
  return (
    <div style={{ opacity: useSceneOpacity() }}>
      <Header index={3} title={p.steps[3]} />
      <Panel style={{ left: 420, top: 230, width: 760, height: 380, padding: 44, ...fadeUp(enter(frame, sec(0.3)), 50), opacity: enter(frame, sec(0.3)) * (1 - grow) }}>
        <Label>Connexion Bureau à distance</Label>
        <div style={{ marginTop: 26 }}>
          <InputField label="Ordinateur" value={typed(p.ip, frame, sec(0.9), 14)} caret={frame < openAt} mono width={672} />
        </div>
        <div style={{ position: "absolute", right: 44, bottom: 44 }}>
          <Button pressed={pulse(frame, openAt - 6)} style={{ width: 220 }}>
            Connexion
          </Button>
        </div>
      </Panel>
      {frame >= openAt && (
        <Panel style={{ left: 420 - 220 * grow, top: 230 - 90 * grow, width: 760 + 440 * grow, height: 380 + 320 * grow, overflow: "hidden" }}>
          <RemoteDesktop width={760 + 440 * grow} height={380 + 320 * grow} ip={p.ip} reveal={enter(frame, openAt + sec(0.4), sec(1))} />
        </Panel>
      )}
    </div>
  );
}

export function Process(props: ProcessProps) {
  const scenes = [ChooseOffer, CityDuration, Pay, Connect];
  return (
    <Stage headline={props.headline}>
      {scenes.map((Scene, i) => (
        <Sequence key={i} from={i * PROCESS_SEGMENT} durationInFrames={PROCESS_SEGMENT} layout="none">
          <Scene p={props} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", right: 120, top: 100, fontFamily: F.mono, fontSize: 16, letterSpacing: "0.06em", color: C.subtle }}>RDPFLEX</div>
    </Stage>
  );
}
