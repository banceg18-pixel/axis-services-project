import { Body, Button, Container, Head, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";
import { colors, fonts } from "@/design/tokens";

// Shared shell of every transactional email: dark brand header, white card
// with hairline border, square corners, mono uppercase button (same visual
// language as the site, see docs/DESIGN_SYSTEM.md).

export type EmailLayoutProps = {
  preview: string;
  footer: string;
  children: ReactNode;
};

export function EmailLayout({ preview, footer, children }: EmailLayoutProps) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: "32px 16px", backgroundColor: colors.surface, fontFamily: fonts.sans, color: colors.ink }}>
        <Container style={{ maxWidth: 520, backgroundColor: "#ffffff", border: `1px solid ${colors.line}` }}>
          <Section style={{ backgroundColor: colors.night, padding: "22px 32px" }}>
            <Text style={{ margin: 0, color: "#ffffff", fontSize: 18, fontWeight: 500, letterSpacing: "-0.3px" }}>RDPFlex</Text>
          </Section>
          <Section style={{ padding: "32px" }}>{children}</Section>
          <Hr style={{ borderColor: colors.line, margin: 0 }} />
          <Section style={{ padding: "20px 32px" }}>
            <Text style={{ margin: 0, color: colors.subtle, fontSize: 12, lineHeight: "18px" }}>{footer}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function EmailHeading({ children }: { children: ReactNode }) {
  return (
    <Text style={{ margin: "0 0 16px", fontSize: 24, fontWeight: 300, letterSpacing: "-0.5px", color: colors.ink }}>
      {children}
    </Text>
  );
}

export function EmailParagraph({ children }: { children: ReactNode }) {
  return <Text style={{ margin: "0 0 16px", fontSize: 15, lineHeight: "24px", color: colors.muted }}>{children}</Text>;
}

export function EmailButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        backgroundColor: colors.night,
        color: "#ffffff",
        padding: "14px 28px",
        fontFamily: fonts.mono,
        fontSize: 13,
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  );
}

export function EmailLinkFallback({ label, href }: { label: string; href: string }) {
  return (
    <Text style={{ margin: "24px 0", fontSize: 12, lineHeight: "18px", color: colors.subtle }}>
      {label}
      <br />
      <Link href={href} style={{ color: colors["info-fg"], wordBreak: "break-all" }}>
        {href}
      </Link>
    </Text>
  );
}
