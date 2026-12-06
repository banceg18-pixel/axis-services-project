'use client';

import { useState, type FormEvent } from 'react';
import { errorClass, fieldClass as field, labelClass as label } from '@/components/forms/fields';
import Select from '@/components/forms/Select';
import ArrowButton from '@/components/ui/ArrowButton';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';

type Fields = {
  name: string;
  company: string;
  size: string;
  email: string;
  message: string;
};

const EMPTY: Fields = { name: '', company: '', size: '', email: '', message: '' };

/**
 * The message form: name, company, its size (a dropdown in the site's look),
 * e-mail and message, sent to /api/contact. It fills the height its card is
 * given (the message box takes what's left), the button across the width
 * at the bottom.
 */
export default function ContactForm({ lang }: { lang: Locale }) {
  const t = getContent(lang).contact.form;
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'not-configured' | 'error'>('idle');

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setStatus('idle');
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<keyof Fields, string>> = {};
    if (!values.name.trim()) next.name = t.errors.name;
    if (!values.company.trim()) next.company = t.errors.company;
    if (!values.size) next.size = t.errors.size;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = t.errors.email;
    if (values.message.trim().length < 10) next.message = t.errors.message;

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, lang }),
      });
      if (res.status === 503) {
        setStatus('not-configured');
        return;
      }
      if (!res.ok) {
        setStatus('error');
        return;
      }
      setStatus('sent');
      setValues(EMPTY);
    } catch {
      setStatus('error');
    }
  };

  const Error = ({ name }: { name: keyof Fields }) =>
    errors[name] ? (
      <p role="alert" className={errorClass}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full flex-1 flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 tb:grid-cols-2">
        <div>
          <label className={label} htmlFor="cf-name">
            {t.nameLabel}
          </label>
          <input
            id="cf-name"
            className={field}
            value={values.name}
            onChange={set('name')}
            aria-invalid={Boolean(errors.name)}
          />
          <Error name="name" />
        </div>

        <div>
          <label className={label} htmlFor="cf-company">
            {t.companyLabel}
          </label>
          <input
            id="cf-company"
            className={field}
            value={values.company}
            onChange={set('company')}
            aria-invalid={Boolean(errors.company)}
          />
          <Error name="company" />
        </div>

        <div>
          <label className={label} htmlFor="cf-size">
            {t.sizeLabel}
          </label>
          <Select
            id="cf-size"
            value={values.size}
            options={t.sizeOptions}
            placeholder={t.sizePlaceholder}
            invalid={Boolean(errors.size)}
            onChange={(size) => set('size')({ target: { value: size } })}
          />
          <Error name="size" />
        </div>

        <div>
          <label className={label} htmlFor="cf-email">
            {t.emailLabel}
          </label>
          <input
            id="cf-email"
            type="email"
            className={field}
            value={values.email}
            onChange={set('email')}
            aria-invalid={Boolean(errors.email)}
          />
          <Error name="email" />
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <label className={label} htmlFor="cf-message">
          {t.messageLabel}
        </label>
        <textarea
          id="cf-message"
          rows={5}
          className={`${field} min-h-[140px] flex-1 resize-none`}
          value={values.message}
          onChange={set('message')}
          aria-invalid={Boolean(errors.message)}
        />
        <Error name="message" />
      </div>

      <ArrowButton type="submit" disabled={status === 'sending'} className="w-full justify-center">
        {status === 'sent' ? t.sentLabel : t.submitLabel}
      </ArrowButton>

      {status === 'sent' && (
        <p role="status" className="text-[15px] text-green">
          {t.thanksMessage}
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="text-[15px] text-[#f0a3a3]">
          {t.errorMessage}
        </p>
      )}
      {status === 'not-configured' && (
        <p role="status" className="text-[15px] text-grey-light">
          {t.notConfiguredMessage}
        </p>
      )}
    </form>
  );
}
