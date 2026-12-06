import type { ReactNode } from "react";

/** Panel used by every account screen (sign-in, sign-up, reset, two-factor). */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-5 border-[0.5px] border-line bg-surface p-8">
      <div className="flex flex-col gap-2">
        <h1 className="type-title text-ink">{title}</h1>
        {subtitle && <p className="type-body text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
