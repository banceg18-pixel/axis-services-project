# Saro clone — https://sarofinance.framer.website/

Mission source: `C:\Users\Chris\Downloads\MISSION.md`. Reproduce EVERYTHING the target site does, measured, never approximated.
**Before any action, read docs/PROGRESS.md and docs/COMPORTEMENTS.md.**

Rules (summary of MISSION §2):
- Fidelity beats speed. Measure, never guess; every value comes from reference/ or source code.
- No WebFetch for audit: curl / Node / Playwright saving raw files. Never print whole Framer files; grep/jq into files.
- Write everything learned to disk. Never ship the Framer runtime or exported HTML.
- Invent no content. No checkbox without a proof path. Same harness (scripts/lib/harness.mjs) for original and clone.
- Frozen reference: compare against reference/har, not the live site. Never submit a valid form on the original.
- Commit after each validated step, proof in message. Max 6 fix cycles per section, then KO.
- Decide autonomously, log in docs/DECISIONS.md. Nothing goes public until `npm run check:launch` passes.

Breakpoints (confirmed from CSS @media): desktop >= 1200, tablet 810–1199, phone <= 809.
Fonts: Switzer (Fontshare), Inter / Inter Display (rsms, OFL), Geist Mono (Google, OFL).
Stack: Next.js App Router + TypeScript, static export, `motion`, CSS Modules + tokens.css, Playwright/pixelmatch/pngjs/sharp.
