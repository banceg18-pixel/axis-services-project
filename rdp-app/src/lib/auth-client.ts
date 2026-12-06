"use client";

import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Browser client for the auth forms. Calls go through /api/auth/*, so the
// rate limits configured in src/lib/auth.ts apply.
export const authClient = createAuthClient({
  plugins: [twoFactorClient()],
});
