// Backup / restore drill (docs/RUNBOOK.md §6), runnable on the development
// machine: logical backup of every table (JSON files), a fresh database
// built from the migrations, restore of the data with foreign keys deferred,
// then a row count comparison of every table. The scratch database and the
// backup files are removed at the end.
//
// Run: node scripts/backup-restore-test.mjs
// (Production uses the managed database backups and pg_dump / pg_restore,
// see the runbook; this drill checks that the schema + data round trip.)
import { execSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DB, startPg } from "./pg.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = "rdpflex_restore_test";
const url = (db) => `postgresql://${DB.user}:${DB.password}@localhost:${DB.port}/${db}?schema=public`;

const pg = await startPg();
const dir = path.join(root, ".pgdata-backup-test");
mkdirSync(dir, { recursive: true });
let ok = false;
try {
  const source = pg.getPgClient(DB.name);
  await source.connect();
  const { rows: tables } = await source.query(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' ORDER BY tablename",
  );

  // 1. Backup: one JSON file per table.
  const started = Date.now();
  const counts = {};
  let bytes = 0;
  for (const { tablename } of tables) {
    const { rows } = await source.query(`SELECT coalesce(json_agg(t), '[]'::json) AS data FROM "${tablename}" t`);
    const file = path.join(dir, `${tablename}.json`);
    writeFileSync(file, JSON.stringify(rows[0].data));
    bytes += statSync(file).size;
    counts[tablename] = rows[0].data.length;
  }
  console.log(`[backup] ${tables.length} tables, ${Math.round(bytes / 1024)} Ko in ${Date.now() - started} ms`);

  // 2. Fresh database from the migrations.
  await source.query(`DROP DATABASE IF EXISTS ${SCRATCH}`);
  await source.query(`CREATE DATABASE ${SCRATCH}`);
  await source.end();
  execSync("npx prisma migrate deploy", { cwd: root, stdio: "ignore", env: { ...process.env, DATABASE_URL: url(SCRATCH) } });

  // 3. Restore, foreign keys deferred (replica mode), then compare.
  const target = pg.getPgClient(SCRATCH);
  await target.connect();
  await target.query("SET session_replication_role = replica");
  for (const { tablename } of tables) {
    const data = readFileSync(path.join(dir, `${tablename}.json`), "utf8");
    await target.query(`INSERT INTO "${tablename}" SELECT * FROM json_populate_recordset(null::"${tablename}", $1::json)`, [data]);
  }
  await target.query("SET session_replication_role = DEFAULT");
  ok = true;
  for (const { tablename } of tables) {
    const { rows } = await target.query(`SELECT count(*)::int AS n FROM "${tablename}"`);
    const same = rows[0].n === counts[tablename];
    if (!same) ok = false;
    console.log(`[restore] ${tablename.padEnd(20)} ${String(counts[tablename]).padStart(6)} → ${String(rows[0].n).padStart(6)} ${same ? "OK" : "DIFFÉRENT"}`);
  }
  await target.end();

  const admin = pg.getPgClient("postgres");
  await admin.connect();
  await admin.query(`DROP DATABASE IF EXISTS ${SCRATCH}`);
  await admin.end();
} finally {
  rmSync(dir, { recursive: true, force: true });
  await pg.stop();
}
console.log(ok ? "[restore] drill passed" : "[restore] drill FAILED");
process.exit(ok ? 0 : 1);
