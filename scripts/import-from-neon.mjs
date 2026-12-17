#!/usr/bin/env node
/**
 * One-off: copy everything the site kept in Neon (Postgres) into the SQLite
 * file the site now uses.
 *
 * Run it once on the server, where the SQLite volume is mounted (in Coolify:
 * the website app > Terminal), with the old Neon connection string:
 *
 *   DATABASE_URL='postgres://...neon.tech/...' node scripts/import-from-neon.mjs
 *
 * It writes to DB_PATH (the same setting the site uses). It copies the
 * testimonials, keeping their ids, so running it twice adds nothing twice.
 * It also lists every other table it finds in Neon, so nothing is missed.
 * Neon itself is only read, never changed.
 */
import { mkdirSync } from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const Database = require("better-sqlite3");

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.error("Set DATABASE_URL to the Neon connection string first.");
  process.exit(1);
}

/** Neon's HTTP SQL endpoint, the same one its serverless driver uses. */
async function neon(query, params = []) {
  const host = new URL(url).hostname.replace(/^[^.]+\./, "api.");
  const res = await fetch(`https://${host}/sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Neon-Connection-String": url,
      "Neon-Raw-Text-Output": "true",
      "Neon-Array-Mode": "true",
    },
    body: JSON.stringify({ query, params }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Neon: ${body.message || res.status}`);
  const names = body.fields.map((f) => f.name);
  return body.rows.map((r) => Object.fromEntries(names.map((n, i) => [n, r[i]])));
}

const dbPath = path.resolve(process.env.DB_PATH || path.join(process.cwd(), "data", "site.sqlite"));
mkdirSync(path.dirname(dbPath), { recursive: true });
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("busy_timeout = 5000");
// Same table as lib/db.ts creates.
sqlite.exec(`CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fullname TEXT NOT NULL,
  profession TEXT NOT NULL,
  content TEXT NOT NULL,
  rate INTEGER NOT NULL,
  created_at INTEGER NOT NULL
)`);

console.log(`Reading from Neon, writing to ${dbPath}\n`);

const tables = (
  await neon(`SELECT table_schema, table_name FROM information_schema.tables
              WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema')
              ORDER BY 1, 2`)
).map((t) => (t.table_schema === "public" ? t.table_name : `${t.table_schema}.${t.table_name}`));
console.log(`Tables in Neon: ${tables.join(", ") || "(none)"}`);

let copied = 0;
if (tables.includes("testimonials")) {
  const rows = await neon("SELECT * FROM testimonials ORDER BY id");
  const insert = sqlite.prepare(
    "INSERT OR IGNORE INTO testimonials (id, fullname, profession, content, rate, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const now = Date.now();
  sqlite.transaction(() => {
    for (const r of rows) {
      copied += insert.run(Number(r.id), r.fullname ?? "", r.profession ?? "", r.content ?? "", Number(r.rate) || 0, now).changes;
    }
  })();
  console.log(`testimonials: ${rows.length} in Neon, ${copied} copied, ${rows.length - copied} already there`);
}

const others = tables.filter((t) => t !== "testimonials");
for (const t of others) {
  const [{ n }] = await neon(`SELECT count(*) AS n FROM ${t.split(".").map((p) => `"${p.replace(/"/g, '""')}"`).join(".")}`);
  console.log(`${t}: ${n} rows, NOT copied (it stays in Neon)`);
}

const total = sqlite.prepare("SELECT count(*) AS n FROM testimonials").get().n;
console.log(`\nDone. SQLite now has ${total} testimonials.`);
if (others.length) console.log("Only testimonials are copied: the site kept nothing else in Neon. Tables listed as NOT copied are left untouched there.");
sqlite.close();
