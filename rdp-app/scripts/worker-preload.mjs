// Preload of the background worker (node --import). The worker runs outside
// Next.js and reuses the server modules: their `import "server-only"` guard
// only resolves inside the React Server bundler, so it is replaced by an
// empty module here. Loads .env like Next.js does.
import { registerHooks } from "node:module";

const STUB = new URL("./server-only-stub.cjs", import.meta.url).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return { url: STUB, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});

try {
  process.loadEnvFile();
} catch {
  // variables already in the environment
}
