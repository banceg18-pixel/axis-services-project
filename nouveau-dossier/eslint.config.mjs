// ESLint 9 flat config. eslint-config-next 15 still ships the legacy
// (.eslintrc) shape, so it is bridged through FlatCompat.
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "data/**",
      "crawl-data/**",
      "public/**",
    ],
  },
  ...compat.extends("next/core-web-vitals"),
  {
    rules: {
      // Every asset is already downloaded at its final size and next/image is
      // configured unoptimized, so plain <img> is the right call here.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
