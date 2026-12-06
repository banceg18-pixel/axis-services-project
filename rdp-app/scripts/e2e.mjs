// End-to-end tests: starts the embedded Postgres, prepares a dedicated
// database (rdpflex_e2e: migrations, seed, simulation reset), starts the
// production server (run `npm run build` first) on port 3100 and the
// background worker on it, runs Playwright, then stops everything. The
// development database is never touched (the lifecycle tests move the clock).
// Extra arguments are passed to Playwright, e.g. `npm run test:e2e -- --headed`.
import { execSync, spawn } from "node:child_process";
import { DB, startPg } from "./pg.mjs";

const PORT = 3100;
const baseUrl = `http://localhost:${PORT}`;

async function waitUntilUp(url, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function kill(child) {
  if (!child?.pid) return;
  try {
    if (process.platform === "win32") execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: "ignore" });
    else process.kill(-child.pid, "SIGTERM");
  } catch {
    // already stopped
  }
}

const E2E_DB = "rdpflex_e2e";

const pg = await startPg();
try {
  await pg.createDatabase(E2E_DB);
  console.log(`[e2e] base « ${E2E_DB} » créée`);
} catch {
  // already there
}
const databaseUrl = `postgresql://${DB.user}:${DB.password}@localhost:${DB.port}/${E2E_DB}?schema=public`;
const testEnv = { ...process.env, DATABASE_URL: databaseUrl, APP_ENV: "development", SEED_DEV_USERS: "true" };
execSync("npx prisma migrate deploy", { stdio: "ignore", env: testEnv });
execSync("npx tsx prisma/seed.ts", { stdio: "ignore", env: testEnv });
// Every run starts at the real time, with fast simulated providers.
const client = pg.getPgClient(E2E_DB);
await client.connect();
await client.query("DELETE FROM settings WHERE key LIKE 'simulation.%'");
await client.end();

const web = spawn("npx", ["next", "start", "-p", String(PORT)], {
  shell: true,
  stdio: "ignore",
  detached: process.platform !== "win32",
  // Auth only trusts requests coming from the configured public URL.
  // The tests create several accounts from the same IP: rate limiting is off for this server only.
  env: { ...testEnv, NEXT_PUBLIC_APP_URL: baseUrl, AUTH_RATE_LIMIT: "off" },
});

// Background worker (delivery, lifecycle), same database and URL.
const worker = spawn("npx", ["tsx", "--import", "./scripts/worker-preload.mjs", "src/worker/index.ts"], {
  shell: true,
  stdio: process.env.E2E_WORKER_LOGS ? "inherit" : "ignore",
  detached: process.platform !== "win32",
  env: { ...testEnv, NEXT_PUBLIC_APP_URL: baseUrl },
});

let code = 1;
try {
  if (!(await waitUntilUp(`${baseUrl}/`, 120_000))) throw new Error("The server did not start (did you run `npm run build`?)");
  const tests = spawn("npx", ["playwright", "test", ...process.argv.slice(2)], {
    shell: true,
    stdio: "inherit",
    env: { ...testEnv, E2E_BASE_URL: baseUrl },
  });
  code = await new Promise((resolve) => tests.on("exit", resolve));
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
} finally {
  kill(web);
  kill(worker);
  await pg.stop();
}
process.exit(code ?? 1);
