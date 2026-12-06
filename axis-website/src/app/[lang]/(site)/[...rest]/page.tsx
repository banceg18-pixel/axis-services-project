import { notFound } from 'next/navigation';

/** Catches any unmatched path so it enters the `[lang]` tree and hits `[lang]/not-found.tsx`. */
export default function CatchAll() {
  notFound();
}
