// Lance Postgres embarqué, le serveur de développement Next.js et le worker
// (tâches de fond : livraison, cycle de vie, fournisseurs).
// Postgres s'arrête automatiquement à la sortie du process (persistant : données conservées).
import { spawn } from "node:child_process";
import { startPg } from "./pg.mjs";

await startPg();

const child = spawn("next", ["dev", "-p", "3000"], { stdio: "inherit", shell: true });
const worker = spawn("npm", ["run", "worker", "--silent"], { stdio: "inherit", shell: true });
child.on("exit", (code) => {
  worker.kill();
  process.exit(code ?? 0);
});
worker.on("exit", (code) => {
  if (code) console.error(`[dev] le worker s'est arrêté (code ${code}) : relancez-le avec npm run worker`);
});
