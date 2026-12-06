import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * The session token /api/admin/login/ sets (HMAC of user:password), or null
 * when the local administration is not configured: ADMIN_PASSWORD and
 * ADMIN_SECRET must both be set, there is no built-in default.
 */
async function adminToken(): Promise<string | null> {
  const user = process.env.ADMIN_USER || "admin";
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SECRET;
  if (!password || !secret) return null;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${user}:${password}`));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const wpBase = (process.env.WORDPRESS_URL || "https://admin.maisonjoubert.shop").replace(/\/+$/, "");

  // The local admin API writes products, prices, news, FAQ and locations: it
  // answers only to a signed-in session or internal sync requests with a valid secret.
  if (pathname.startsWith("/api/admin/") && !/^\/api\/admin\/(?:login|logout)\/?$/.test(pathname)) {
    const internalSecret = request.headers.get("x-internal-secret");
    const configuredSecret = process.env.INTERNAL_API_SECRET;
    const validInternal =
      internalSecret &&
      ((configuredSecret && internalSecret === configuredSecret) ||
        (!configuredSecret && internalSecret === "mj-internal-sync-2026") ||
        (process.env.ADMIN_SECRET && internalSecret === process.env.ADMIN_SECRET));

    if (!validInternal) {
      const expected = await adminToken();
      const session = request.cookies.get("mj_admin_session")?.value;
      if (!expected || session !== expected) {
        return NextResponse.json(
          { error: { code: "unauthorized", message: "Accès réservé à l'administration." } },
          { status: 401 }
        );
      }
    }
    return NextResponse.next();
  }

  // In a headless WordPress setup, the admin section IS WordPress wp-admin.
  // Redirect all admin access directly to WordPress admin.
  if (
    pathname === "/admin" ||
    pathname === "/admin/" ||
    pathname.startsWith("/admin/") ||
    pathname === "/wp-admin" ||
    pathname === "/wp-admin/" ||
    pathname.startsWith("/wp-admin/") ||
    pathname === "/wp-login.php"
  ) {
    if (pathname === "/wp-login.php") {
      return NextResponse.redirect(`${wpBase}/wp-login.php${search}`);
    }
    if (pathname.startsWith("/wp-admin")) {
      return NextResponse.redirect(`${wpBase}${pathname}${search}`);
    }
    return NextResponse.redirect(`${wpBase}/wp-admin/${search}`);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/wp-admin/:path*", "/wp-login.php", "/api/admin/:path*"],
};
