import { Link, Section, Text } from "@react-email/components";
import { colors, fonts } from "@/design/tokens";
import { EmailButton, EmailHeading, EmailLayout, EmailParagraph } from "./EmailLayout";

// Order and server emails. Texts come from messages/<locale>.json through the
// builders (src/emails/builders.tsx); no infrastructure provider is ever named.

export type DetailRow = { label: string; value: string; mono?: boolean };

function Details({ rows }: { rows: DetailRow[] }) {
  return (
    <Section style={{ margin: "8px 0 20px", border: `1px solid ${colors.line}` }}>
      {rows.map((row, i) => (
        <table key={row.label} role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{ borderTop: i === 0 ? "none" : `1px solid ${colors.line}` }}>
          <tbody>
            <tr>
              <td style={{ padding: "12px 16px", fontSize: 13, color: colors.subtle, verticalAlign: "top" }}>{row.label}</td>
              <td
                style={{
                  padding: "12px 16px",
                  fontSize: 13,
                  color: colors.ink,
                  textAlign: "right",
                  fontFamily: row.mono ? fonts.mono : undefined,
                  wordBreak: "break-all",
                }}
              >
                {row.value}
              </td>
            </tr>
          </tbody>
        </table>
      ))}
    </Section>
  );
}

function Steps({ title, steps }: { title?: string; steps: string[] }) {
  return (
    <Section style={{ margin: "4px 0 20px" }}>
      {title && <Text style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 500, color: colors.ink }}>{title}</Text>}
      {steps.map((step, i) => (
        <table key={step} role="presentation" width="100%" cellPadding={0} cellSpacing={0}>
          <tbody>
            <tr>
              <td style={{ width: 32, verticalAlign: "top", padding: "2px 0 10px" }}>
                <span
                  style={{
                    display: "inline-block",
                    width: 20,
                    height: 20,
                    lineHeight: "20px",
                    textAlign: "center",
                    border: `1px solid ${colors.ink}`,
                    fontFamily: fonts.mono,
                    fontSize: 11,
                    color: colors.ink,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </td>
              <td style={{ padding: "0 0 10px", fontSize: 14, lineHeight: "22px", color: colors.muted }}>{step}</td>
            </tr>
          </tbody>
        </table>
      ))}
    </Section>
  );
}

type NoteTone = "info" | "warning" | "danger" | "success";

function Note({ tone, children }: { tone: NoteTone; children: string }) {
  return (
    <Section style={{ margin: "0 0 20px", padding: "14px 16px", backgroundColor: colors[`${tone}-bg`], borderLeft: `2px solid ${colors[`${tone}-fg`]}` }}>
      <Text style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: colors[`${tone}-fg`] }}>{children}</Text>
    </Section>
  );
}

export type TransactionalEmailProps = {
  preview: string;
  title: string;
  greeting?: string;
  paragraphs: string[];
  rows?: DetailRow[];
  stepsTitle?: string;
  steps?: string[];
  notes?: Array<{ tone: NoteTone; text: string }>;
  after?: string[];
  cta?: { label: string; url: string };
  secondaryLink?: { label: string; url: string };
  footer: string;
};

/** Every customer email: heading, text, details, steps, highlighted notes and one button. */
export function TransactionalEmail(props: TransactionalEmailProps) {
  return (
    <EmailLayout preview={props.preview} footer={props.footer}>
      <EmailHeading>{props.title}</EmailHeading>
      {props.greeting && <EmailParagraph>{props.greeting}</EmailParagraph>}
      {props.paragraphs.map((p) => (
        <EmailParagraph key={p}>{p}</EmailParagraph>
      ))}
      {props.rows && props.rows.length > 0 && <Details rows={props.rows} />}
      {props.steps && props.steps.length > 0 && <Steps title={props.stepsTitle} steps={props.steps} />}
      {props.notes?.map((n) => (
        <Note key={n.text} tone={n.tone}>
          {n.text}
        </Note>
      ))}
      {props.after?.map((p) => (
        <EmailParagraph key={p}>{p}</EmailParagraph>
      ))}
      {props.cta && <EmailButton href={props.cta.url}>{props.cta.label}</EmailButton>}
      {props.secondaryLink && (
        <Text style={{ margin: "20px 0 0", fontSize: 13 }}>
          <Link href={props.secondaryLink.url} style={{ color: colors["info-fg"], textDecoration: "underline" }}>
            {props.secondaryLink.label}
          </Link>
        </Text>
      )}
    </EmailLayout>
  );
}

export function AdminAlertEmail({ title, lines, url }: { title: string; lines: string[]; url: string | null }) {
  return (
    <EmailLayout preview={title} footer="Alerte automatique du back-office RDPFlex.">
      <EmailHeading>{title}</EmailHeading>
      {lines.map((line) => (
        <Text key={line} style={{ margin: "0 0 8px", fontSize: 14, lineHeight: "22px", color: colors.muted }}>
          {line}
        </Text>
      ))}
      {url && <EmailButton href={url}>Ouvrir dans le back-office</EmailButton>}
    </EmailLayout>
  );
}
