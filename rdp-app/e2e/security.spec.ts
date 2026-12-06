import { expect, test } from "@playwright/test";

// Security headers (docs/RDPFLEX_SPEC.md §12, docs/SECURITY_REVIEW.md): the
// Content-Security-Policy is really served, with a fresh nonce on every page,
// the page scripts carry it, and the browser reports no violation.

const pages = ["/", "/commander?offre=basique", "/guide", "/connexion"];

for (const path of pages) {
  test(`a nonce CSP is enforced without violation on ${path}`, async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (/content security policy/i.test(message.text())) violations.push(message.text());
    });
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => console.error(`Content Security Policy: ${e.violatedDirective} ${e.blockedURI}`));
    });

    const response = await page.goto(path);
    const csp = response?.headers()["content-security-policy"] ?? "";
    expect(/'nonce-([^']+)'/.exec(csp)?.[1], "CSP header with a nonce").toBeTruthy();
    expect(csp).toContain("'strict-dynamic'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("'unsafe-eval'");

    // Every script of the server HTML carries that response's nonce (fetched
    // again: the body of a streamed navigation is not kept). Chunks loaded
    // later by those scripts are trusted through 'strict-dynamic'.
    const raw = await page.request.get(path);
    const rawNonce = /'nonce-([^']+)'/.exec(raw.headers()["content-security-policy"] ?? "")?.[1];
    const scripts = (await raw.text()).match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    expect(scripts.filter((tag) => !tag.includes(`nonce="${rawNonce}"`))).toEqual([]);

    await page.waitForLoadState("networkidle");
    expect(violations).toEqual([]);
  });
}

test("each response gets its own nonce", async ({ request }) => {
  const nonceOf = async () => /'nonce-([^']+)'/.exec((await request.get("/")).headers()["content-security-policy"] ?? "")?.[1];
  const [a, b] = [await nonceOf(), await nonceOf()];
  expect(a).toBeTruthy();
  expect(a).not.toBe(b);
});

test("the health check answers without detail", async ({ request }) => {
  const response = await request.get("/api/health");
  const body = await response.json();
  expect(Object.keys(body).sort()).toEqual(["database", "status", "worker"]);
  expect(body.database).toBe(true);
});
