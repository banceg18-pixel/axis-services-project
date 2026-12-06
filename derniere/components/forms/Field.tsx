'use client';

import { clsx } from 'clsx';
import styles from './Field.module.css';

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={styles.error} role="alert">
      {message}
    </p>
  );
}

interface BaseProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
}

export function TextField({
  id,
  label,
  error,
  required,
  className,
  type = 'text',
  ...rest
}: BaseProps & React.InputHTMLAttributes<HTMLInputElement>) {
  const errId = `${id}-error`;
  return (
    <div className={clsx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={clsx(styles.input, error && styles.inputError)}
        {...rest}
      />
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  required,
  className,
  ...rest
}: BaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const errId = `${id}-error`;
  return (
    <div className={clsx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <textarea
        id={id}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={clsx(styles.input, styles.textarea, error && styles.inputError)}
        {...rest}
      />
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function SelectField({
  id,
  label,
  error,
  required,
  className,
  children,
  ...rest
}: BaseProps & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const errId = `${id}-error`;
  return (
    <div className={clsx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <select
        id={id}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errId : undefined}
        className={clsx(styles.input, styles.select, error && styles.inputError)}
        {...rest}
      >
        {children}
      </select>
      <FieldError id={errId} message={error} />
    </div>
  );
}
