// Démarre Postgres, exécute la commande passée en argument, puis arrête Postgres.
// Ex : node scripts/with-db.mjs npx prisma migrate dev --name init
import { spawn } from "node:child_process";
import { startPg } from "./pg.mjs";

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("usage: node scripts/with-db.mjs <commande> [args…]");
  process.exit(1);
}

const pg = await startPg();
const child = spawn(args[0], args.slice(1), { stdio: "inherit", shell: true });
const code = await new Promise((resolve) => child.on("exit", resolve));
await pg.stop();
process.exit(code ?? 0);
