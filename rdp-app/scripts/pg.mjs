// Postgres local embarqué (embedded-postgres) pour le développement.
// Binaire réel PostgreSQL, sans installation système ni Docker.
import EmbeddedPostgres from "embedded-postgres";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, ".pgdata");

export const DB = { user: "rdpflex", password: "rdpflex", port: 5433, name: "rdpflex_dev" };

/**
 * Sous Windows, embedded-postgres arrête le serveur avec « taskkill /f » :
 * arrêt brutal (récupération après crash au démarrage suivant) et, avec
 * PostgreSQL 18, des processus d'E/S orphelins qui gardent le port 5433 et
 * empêchent le redémarrage. On arrête donc proprement avec pg_ctl.
 */
function pgCtl() {
  const require = createRequire(import.meta.url);
  // The package only exports dist/index.js: the binaries are next to dist/.
  const pkg = path.dirname(path.dirname(require.resolve("@embedded-postgres/windows-x64")));
  return path.join(pkg, "native", "bin", "pg_ctl.exe");
}

export function createPg() {
  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: DB.user,
    password: DB.password,
    port: DB.port,
    persistent: true,
    // Forcer UTF-8 : sur Windows, initdb prendrait sinon le codepage système
    // (WIN1252), incapable de stocker emoji et Unicode complet.
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    // Pas de processus « io_worker » (PostgreSQL 18) : rien ne survit à l'arrêt.
    postgresFlags: ["-c", "io_method=sync"],
    onLog: () => {},
    onError: (e) => {
      // Bruit attendu à l'arrêt du cluster (le pool se ferme) : on l'ignore.
      const msg = String(e?.code || e?.message || e);
      if (msg.includes("ECONNRESET") || msg.includes("Connection terminated")) return;
      console.error("[pg]", e);
    },
  });
  if (process.platform === "win32") {
    pg.stop = async () => {
      if (!pg.process) return;
      try {
        execFileSync(pgCtl(), ["stop", "-D", dataDir, "-m", "fast", "-w", "-t", "60"], { stdio: "ignore" });
      } catch {
        // déjà arrêté
      }
      pg.process = undefined;
    };
  }
  return pg;
}

/** Démarre le cluster (initialisation au premier lancement) et garantit la base. */
export async function startPg() {
  const pg = createPg();
  const initialised = fs.existsSync(path.join(dataDir, "PG_VERSION"));
  if (!initialised) {
    console.log("[pg] initialisation du cluster…");
    await pg.initialise();
  }
  await pg.start();
  try {
    await pg.createDatabase(DB.name);
    console.log(`[pg] base « ${DB.name} » créée`);
  } catch {
    // La base existe déjà : rien à faire.
  }
  console.log(`[pg] prêt sur localhost:${DB.port} (db=${DB.name})`);
  return pg;
}
