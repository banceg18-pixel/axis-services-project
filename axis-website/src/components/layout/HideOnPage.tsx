'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Renders its children everywhere except on pages whose path ends with `suffix`. */
export default function HideOnPage({ suffix, children }: { suffix: string; children: ReactNode }) {
  return usePathname().endsWith(suffix) ? null : <>{children}</>;
}
