import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "./proxy";

describe("Content-Security-Policy", () => {
  const production = contentSecurityPolicy("abc123", false);

  it("only runs scripts carrying the request nonce in production", () => {
    expect(production).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(production).not.toContain("unsafe-eval");
    expect(production).not.toMatch(/script-src[^;]*unsafe-inline/);
  });

  it("forbids framing, plugins and foreign form targets", () => {
    expect(production).toContain("frame-ancestors 'none'");
    expect(production).toContain("object-src 'none'");
    expect(production).toContain("form-action 'self' https://checkout.stripe.com");
    expect(production).toContain("upgrade-insecure-requests");
  });

  it("keeps hot reload working in development", () => {
    const dev = contentSecurityPolicy("abc123", true);
    expect(dev).toContain("'unsafe-eval'");
    expect(dev).not.toContain("upgrade-insecure-requests");
  });
});
