import { EmailButton, EmailHeading, EmailLayout, EmailLinkFallback, EmailParagraph } from "./EmailLayout";

// Account emails that carry a single action link (email verification,
// password reset). Texts come from messages/<locale>.json via the caller.

export type AccountLinkEmailProps = {
  preview: string;
  title: string;
  greeting: string;
  body: string;
  cta: string;
  url: string;
  ignore: string;
  linkFallback: string;
  footer: string;
};

export function AccountLinkEmail(props: AccountLinkEmailProps) {
  return (
    <EmailLayout preview={props.preview} footer={props.footer}>
      <EmailHeading>{props.title}</EmailHeading>
      <EmailParagraph>{props.greeting}</EmailParagraph>
      <EmailParagraph>{props.body}</EmailParagraph>
      <EmailButton href={props.url}>{props.cta}</EmailButton>
      <EmailLinkFallback label={props.linkFallback} href={props.url} />
      <EmailParagraph>{props.ignore}</EmailParagraph>
    </EmailLayout>
  );
}
