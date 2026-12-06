"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { contactPage } from "@/data/site";
import { products } from "@/data/products";
import { cn } from "@/lib/utils";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

type Status = "idle" | "submitting" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const f = contactPage.form;
  const [values, setValues] = useState({ name: "", email: "", bike: "", message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = "Please enter your name.";
    if (!values.email.trim()) next.email = "Please enter your email.";
    else if (!EMAIL_RE.test(values.email.trim())) next.email = "Please enter a valid email address.";
    if (!values.message.trim()) next.message = "Please enter a message.";
    return next;
  }

  function update(field: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    // Clear a field error as the user corrects it.
    setErrors((e) => (e[field as keyof FieldErrors] ? { ...e, [field]: undefined } : e));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "submitting") return; // guard against repeated submits
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("error");
      setServerMessage("");
      return;
    }

    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setServerMessage(data?.message ?? "Something went wrong. Please try again.");
        if (data?.errors) setErrors(data.errors);
        return;
      }
      setStatus("success");
      setServerMessage(data?.message ?? "Thanks — your message has been received.");
      setValues({ name: "", email: "", bike: "", message: "" });
    } catch {
      setStatus("error");
      setServerMessage("Network error. Please check your connection and try again.");
    }
  }

  const inputBase =
    "w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted-light focus:border-accent";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" data-testid="contact-form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={errors.name}>
          <input
            type="text"
            name="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder={f.namePlaceholder}
            aria-invalid={!!errors.name}
            className={cn(inputBase, errors.name ? "border-red-400" : "border-ink/10")}
          />
        </Field>

        <Field label="Email" error={errors.email}>
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder={f.emailPlaceholder}
            aria-invalid={!!errors.email}
            className={cn(inputBase, errors.email ? "border-red-400" : "border-ink/10")}
          />
        </Field>
      </div>

      <Field label={f.selectLabel}>
        <select
          name="bike"
          value={values.bike}
          onChange={(e) => update("bike", e.target.value)}
          className={cn(inputBase, "border-ink/10 appearance-none bg-[length:1rem] pr-10")}
        >
          <option value="">{f.selectPlaceholder}</option>
          {products.map((p) => (
            <option key={p.slug} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Message" error={errors.message}>
        <textarea
          name="message"
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          placeholder={f.messagePlaceholder}
          rows={5}
          aria-invalid={!!errors.message}
          className={cn(inputBase, "resize-none", errors.message ? "border-red-400" : "border-ink/10")}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn-accent min-w-32 disabled:opacity-60"
          data-testid="contact-submit"
        >
          {status === "submitting" ? (
            <span className="flex items-center gap-2">
              <Spinner /> Sending…
            </span>
          ) : (
            f.submitLabel
          )}
        </button>

        <AnimatePresence>
          {status === "success" && serverMessage && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm font-medium text-green-700"
              role="status"
              data-testid="contact-success"
            >
              {serverMessage}
            </motion.p>
          )}
          {status === "error" && serverMessage && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm font-medium text-red-600"
              role="alert"
              data-testid="contact-error"
            >
              {serverMessage}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-red-600" data-testid="field-error">
          {error}
        </span>
      )}
    </label>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );
}
