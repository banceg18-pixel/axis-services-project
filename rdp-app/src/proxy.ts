import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Next.js 16 proxy (formerly middleware), on every page:
// 1. Content-Security-Policy with a per-request nonce (docs/RDPFLEX_SPEC.md
//    §12): only the scripts emitted by Next.js run; no third-party script is
//    loaded (Stripe Checkout is a redirect). Next.js reads the nonce from the
//    request header and stamps it on its own scripts.
// 2. Customer space and back-office: no session cookie → login page. Roles,
//    email verification and two-factor are enforced on the server by
//    src/server/session.ts (requireUser / requireStaff).

const PROTECTED = ["/espace", "/admin"];

export function contentSecurityPolicy(nonce: string, dev = process.env.NODE_ENV !== "production"): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    // Inline style attributes come from React and Framer Motion; no external stylesheet.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self'",
    `connect-src 'self'${dev ? " ws: wss:" : ""}`,
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "form-action 'self' https://checkout.stripe.com",
    "base-uri 'self'",
    "object-src 'none'",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (!getSessionCookie(request, { cookiePrefix: "rdpflex" })) {
      const url = new URL("/connexion", request.url);
      url.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", csp);
  return response;
}

export const config = {
  // Pages only: API routes, static files, images and media are left alone.
  matcher: [
    {
      source: "/((?!api/|_next/static|_next/image|favicon|icon|apple-icon|robots.txt|sitemap.xml|fonts/|images/|videos/).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
