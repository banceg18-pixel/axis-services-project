import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  twoFactorEnabled: boolean;
};

/** Session of the current request (memoized per request), or null. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user as typeof session.user & { role?: string; twoFactorEnabled?: boolean | null };
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    role: (u.role as UserRole) ?? "client",
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
  };
});

/** Only internal paths are accepted as post-login destinations. */
export function safeCallbackPath(raw: unknown, fallback = "/espace"): string {
  return typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : fallback;
}

export function loginUrl(callbackPath: string): string {
  return `/connexion?callbackUrl=${encodeURIComponent(callbackPath)}`;
}

/** Signed-in customer (any role). */
export async function requireUser(callbackPath: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(loginUrl(callbackPath));
  return user;
}

export const STAFF_ROLES: UserRole[] = ["admin", "support"];

/** What still blocks a staff member from the back-office, if anything. */
export function staffAccessIssue(user: CurrentUser): "not-staff" | "email-unverified" | "two-factor-required" | null {
  if (!STAFF_ROLES.includes(user.role)) return "not-staff";
  if (!user.emailVerified) return "email-unverified";
  if (!user.twoFactorEnabled) return "two-factor-required";
  return null;
}

/**
 * Back-office guard: staff role, verified email and two-factor enabled.
 * With two-factor enabled, signing in requires the TOTP code, so every staff
 * session has passed the second factor.
 */
export async function requireStaff(callbackPath: string, roles: UserRole[] = STAFF_ROLES): Promise<CurrentUser> {
  const user = await requireUser(callbackPath);
  const issue = staffAccessIssue(user);
  if (issue === "not-staff" || !roles.includes(user.role)) redirect("/espace");
  if (issue) redirect("/admin/security");
  return user;
}

/** Same guard for Server Actions: throws instead of redirecting. */
export async function assertStaff(roles: UserRole[] = ["admin"]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user || staffAccessIssue(user) !== null || !roles.includes(user.role)) {
    throw new Error("Forbidden");
  }
  return user;
}
