import { config } from "zod/v4/core";

// Runs in the browser before the app hydrates. Zod 4 probes `new Function("")`
// to decide whether to compile its parsers; the strict Content-Security-Policy
// (src/proxy.ts) blocks it and reports a violation even though Zod catches the
// error. Validation is identical without the compiled fast path.
config({ jitless: true });
