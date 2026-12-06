"use client";

import { useTranslations } from "next-intl";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useAuthError } from "@/components/auth/useAuthError";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { authClient } from "@/lib/auth-client";
import { rebootAction, revealPasswordAction, supportAction, updateNameAction, type AccountActionState } from "@/server/account/actions";
import { CopyButton } from "./CopyButton";

const idle: AccountActionState = { status: "idle" };

/** Submits without React's form reset, so what was typed stays after an error. */
function useAccountAction(action: (prev: AccountActionState, form: FormData) => Promise<AccountActionState>) {
  const [state, dispatch, pending] = useActionState(action, idle);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  };
  return { state, onSubmit, pending };
}

function Feedback({ state }: { state: AccountActionState }) {
  if (state.status === "idle" || !state.message) return null;
  return <Notice tone={state.status === "success" ? "success" : "danger"}>{state.message}</Notice>;
}

const linkButton = "type-caption-regular cursor-pointer text-navy underline underline-offset-2 hover:text-badge";

/** Masked password, revealed after the customer confirms the account password. */
export function RevealPassword({ reference }: { reference: string }) {
  const t = useTranslations("space.server");
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { state, onSubmit, pending } = useAccountAction(revealPasswordAction);

  if (state.status === "success" && state.password && !hidden) {
    return (
      <span className="flex flex-wrap items-center gap-x-4 gap-y-1 md:justify-end">
        <code className="font-mono text-[14px] break-all text-ink" data-testid="rdp-password">
          {state.password}
        </code>
        <CopyButton value={state.password} label={t("copy")} copiedLabel={t("copied")} />
        <button type="button" onClick={() => setHidden(true)} className={linkButton}>
          {t("revealHide")}
        </button>
      </span>
    );
  }

  if (!open || hidden) {
    return (
      <span className="flex flex-wrap items-center gap-x-4 md:justify-end">
        <span aria-hidden className="font-mono tracking-[0.2em] text-subtle">
          ••••••••••••
        </span>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setHidden(false);
          }}
          className={linkButton}
        >
          {t("reveal")}
        </button>
      </span>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-[360px] flex-col gap-3 text-left md:ml-auto">
      <input type="hidden" name="reference" value={reference} />
      <p className="type-caption text-subtle">{t("revealHelp")}</p>
      <Field label={t("accountPassword")} name="password" type="password" autoComplete="current-password" required autoFocus />
      {state.status === "error" && state.message && <Notice tone="danger">{state.message}</Notice>}
      <SubmitButton pending={pending} pendingLabel={t("revealPending")} variant="secondary">
        {t("revealSubmit")}
      </SubmitButton>
    </form>
  );
}

export function RebootButton({ reference }: { reference: string }) {
  const t = useTranslations("space.server");
  const { state, onSubmit, pending } = useAccountAction(rebootAction);
  return (
    <form
      onSubmit={(event) => {
        if (!window.confirm(t("rebootConfirm"))) {
          event.preventDefault();
          return;
        }
        onSubmit(event);
      }}
      className="flex flex-col gap-3"
    >
      <input type="hidden" name="reference" value={reference} />
      <SubmitButton pending={pending} pendingLabel={t("rebootPending")} variant="secondary">
        {t("reboot")}
      </SubmitButton>
      <Feedback state={state} />
    </form>
  );
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const t = useTranslations("space.account");
  const { state, onSubmit, pending } = useAccountAction(updateNameAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label={t("name")} name="name" defaultValue={name} autoComplete="name" required error={state.errors?.name} />
      <Field label={t("email")} name="email" value={email} readOnly hint={t("emailHint")} />
      <Feedback state={state} />
      <SubmitButton pending={pending} pendingLabel={t("pending")} variant="secondary" className="md:w-auto md:self-start">
        {t("saveName")}
      </SubmitButton>
    </form>
  );
}

/** Password change through Better Auth (other sessions are signed out). */
export function PasswordForm() {
  const t = useTranslations("space.account");
  const toMessage = useAuthError();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setPending(true);
        setResult(null);
        const { error } = await authClient.changePassword({
          currentPassword: String(data.get("currentPassword") ?? ""),
          newPassword: String(data.get("newPassword") ?? ""),
          revokeOtherSessions: true,
        });
        setPending(false);
        if (error) setResult({ ok: false, message: toMessage(error) ?? "" });
        else {
          form.reset();
          setResult({ ok: true, message: t("passwordChanged") });
        }
      }}
      className="flex flex-col gap-4"
    >
      <Field label={t("currentPassword")} name="currentPassword" type="password" autoComplete="current-password" required />
      <Field
        label={t("newPassword")}
        name="newPassword"
        type="password"
        autoComplete="new-password"
        minLength={10}
        maxLength={72}
        required
        hint={t("newPasswordHint")}
      />
      {result && <Notice tone={result.ok ? "success" : "danger"}>{result.message}</Notice>}
      <SubmitButton pending={pending} pendingLabel={t("pending")} variant="secondary" className="md:w-auto md:self-start">
        {t("changePassword")}
      </SubmitButton>
    </form>
  );
}

export function SupportForm({ servers, defaultReference }: { servers: Array<{ reference: string; label: string }>; defaultReference?: string }) {
  const t = useTranslations("space.support");
  const { state, onSubmit, pending } = useAccountAction(supportAction);
  if (state.status === "success") return <Feedback state={state} />;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Select
        label={t("server")}
        name="reference"
        defaultValue={defaultReference ?? ""}
        options={[{ value: "", label: t("serverNone") }, ...servers.map((s) => ({ value: s.reference, label: s.label }))]}
      />
      <Field label={t("subject")} name="subject" required maxLength={120} error={state.errors?.subject} />
      <Textarea label={t("message")} name="message" required rows={6} maxLength={5000} hint={t("messageHint")} error={state.errors?.message} />
      {state.status === "error" && state.message && <Notice tone="danger">{state.message}</Notice>}
      <SubmitButton pending={pending} pendingLabel={t("sending")} className="md:w-auto md:self-start">
        {t("send")}
      </SubmitButton>
    </form>
  );
}
