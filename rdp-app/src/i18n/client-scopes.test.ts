import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import fr from "../../messages/fr.json";
import { CLIENT_SCOPES } from "./client-scopes";

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [full] : [];
  });
}

describe("translations sent to the browser", () => {
  const scoped = new Set<string>(Object.values(CLIENT_SCOPES).flat());

  it("cover every namespace a client component reads", () => {
    const missing = sourceFiles(path.resolve(__dirname, ".."))
      .map((file) => ({ file, source: readFileSync(file, "utf8") }))
      .filter(({ source }) => /^["']use client["']/m.test(source))
      .flatMap(({ file, source }) =>
        [...source.matchAll(/useTranslations\(\s*["']([^"'.]+)/g)].map((m) => ({ file: path.basename(file), namespace: m[1] })),
      )
      .filter(({ namespace }) => !scoped.has(namespace));
    expect(missing).toEqual([]);
  });

  it("only name namespaces that exist", () => {
    expect([...scoped].filter((ns) => !(ns in fr))).toEqual([]);
  });
});
