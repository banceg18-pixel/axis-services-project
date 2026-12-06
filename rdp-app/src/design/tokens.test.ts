import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { colors } from "./tokens";

const css = readFileSync(fileURLToPath(new URL("../app/globals.css", import.meta.url)), "utf8");
const theme = css.slice(css.indexOf("@theme"), css.indexOf("}", css.indexOf("@theme")));

describe("design tokens", () => {
  it.each(Object.entries(colors))("--color-%s matches globals.css", (name, value) => {
    const match = theme.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6,8});`));
    expect(match?.[1]?.toLowerCase()).toBe(value.toLowerCase());
  });
});
