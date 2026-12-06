import { interpolate, useCurrentFrame } from "remotion";
import { guideWindowsDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, exit, fadeUp, move, sec } from "../kit/theme";
import { Button, Cursor, InputField, Label, Panel, RemoteDesktop, StepMarker, Title, typed } from "../kit/ui";

// Video 5a — Connection guide, Windows (16 s): Remote Desktop Connection,
// the IP address, the credentials, the certificate, then the desktop.

export type GuideWindowsProps = typeof guideWindowsDefaults;
export const GUIDE_DURATION = sec(16);

const T = { dialog: sec(0.4), type: sec(1.8), connect: sec(4.2), creds: sec(4.8), user: sec(5.6), pass: sec(7), ok: sec(8.6), cert: sec(9.1), yes: sec(10.4), desktop: sec(10.9) };
const click = (frame: number, at: number) => interpolate(frame, [at, at + 3, at + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

function Dialog({ title, children, left, top, width, height, opacity }: { title: string; children: React.ReactNode; left: number; top: number; width: number; height: number; opacity: number }) {
  return (
    <Panel style={{ left, top, width, height, opacity, overflow: "hidden" }}>
      <div style={{ height: 50, background: C.surface, borderBottom: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
        <span style={{ width: 18, height: 14, border: `1.5px solid ${C.ink}` }} />
        <span style={{ fontSize: 18, color: C.ink }}>{title}</span>
      </div>
      <div style={{ padding: 34 }}>{children}</div>
    </Panel>
  );
}

export function GuideWindows(props: GuideWindowsProps) {
  const frame = useCurrentFrame();
  const step = frame < T.type ? 0 : frame < T.creds ? 1 : frame < T.desktop ? 2 : 3;
  const first = enter(frame, T.dialog) * exit(frame, T.creds, sec(0.3));
  const second = enter(frame, T.creds, sec(0.6)) * exit(frame, T.cert, sec(0.3));
  const third = enter(frame, T.cert, sec(0.5)) * exit(frame, T.desktop, sec(0.3));
  const desktop = enter(frame, T.desktop, sec(1));

  const cursor = (() => {
    if (frame < T.creds) return { x: move(frame, sec(3.2), sec(0.8), 1250, 985), y: move(frame, sec(3.2), sec(0.8), 820, 488) };
    if (frame < T.cert) return { x: move(frame, sec(7.8), sec(0.6), 985, 1010), y: move(frame, sec(7.8), sec(0.6), 488, 548) };
    return { x: move(frame, sec(9.6), sec(0.6), 1010, 985), y: move(frame, sec(9.6), sec(0.6), 548, 498) };
  })();

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 120, top: 80, display: "flex", flexDirection: "column", gap: 14, opacity: enter(frame, 0) }}>
        <Label>Guide de connexion · Windows</Label>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <StepMarker n={step + 1} state="active" />
          <Title size={40}>{props.captions[step]}</Title>
        </div>
      </div>

      <Dialog title={props.dialogTitle} left={460} top={250} width={680} height={380} opacity={first}>
        <InputField label={props.computerLabel} value={typed(props.ip, frame, T.type, 12)} caret={frame >= T.type && frame < T.connect} mono width={610} />
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 54 }}>
          <Button pressed={click(frame, T.connect - 6)} style={{ width: 220 }}>
            {props.connect}
          </Button>
        </div>
      </Dialog>

      <Dialog title={props.credentialsTitle} left={460} top={230} width={680} height={470} opacity={second}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <InputField label={props.userLabel} value={typed(props.username, frame, T.user, 14)} caret={frame >= T.user && frame < T.pass} mono width={610} />
          <InputField label={props.passwordLabel} value={"•".repeat(Math.min(16, Math.max(0, Math.floor((frame - T.pass) / 2))))} caret={frame >= T.pass && frame < T.ok} mono width={610} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30 }}>
          <Button pressed={click(frame, T.ok - 6)} style={{ width: 160 }}>
            {props.ok}
          </Button>
        </div>
      </Dialog>

      <Dialog title={props.dialogTitle} left={500} top={300} width={600} height={260} opacity={third}>
        <div style={{ fontSize: 22, color: C.ink }}>{props.certificate}</div>
        <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 18, color: C.subtle }}>{props.ip}</div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30 }}>
          <Button pressed={click(frame, T.yes - 6)} style={{ width: 140 }}>
            {props.yes}
          </Button>
        </div>
      </Dialog>

      {frame >= T.desktop && (
        <Panel style={{ left: 260, top: 210, width: 1080, height: 620, overflow: "hidden", ...fadeUp(desktop, 40) }}>
          <RemoteDesktop width={1080} height={620} ip={props.ip} reveal={enter(frame, T.desktop + sec(0.3), sec(1))} />
        </Panel>
      )}

      <Cursor x={cursor.x} y={cursor.y} pressed={click(frame, T.connect - 6) + click(frame, T.ok - 6) + click(frame, T.yes - 6)} opacity={enter(frame, sec(3), sec(0.3)) * (1 - desktop)} />
    </Stage>
  );
}
