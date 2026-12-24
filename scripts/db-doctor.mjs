/**
 * Build-time database diagnostic.
 *
 * Runs during `npm run build` on the Vercel build image, which has unrestricted
 * outbound internet access. It verifies DATABASE_URL and, when that fails, probes
 * the known Supabase pooler cluster/username combinations so the correct
 * connection string can be identified from the build log.
 *
 * It never fails the build: every problem is reported and the script exits 0 so
 * a diagnostic can never break a deployment.
 */
import dns from "node:dns/promises";
import net from "node:net";
import pkg from "pg";

const { Pool } = pkg;
const L = (s) => console.log("[db-doctor] " + s);

const raw = process.env.DATABASE_URL;
if (!raw) {
  L("DATABASE_URL is NOT SET in the build environment");
  process.exit(0);
}

let u;
try {
  u = new URL(raw);
} catch {
  L("DATABASE_URL is not a valid URL");
  process.exit(0);
}

const projectRef = (u.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/) || [])[1]
  || (u.username.match(/^postgres\.([a-z0-9]+)$/) || [])[1]
  || process.env.SUPABASE_PROJECT_REF
  || "";

L(`host=${u.hostname} port=${u.port || 5432} user=${u.username} database=${u.pathname.slice(1)}`);
L(`password present=${u.password ? "yes (len " + u.password.length + ")" : "NO"} query="${u.search}"`);
L(`derived projectRef="${projectRef}"`);

async function tryConnect(label, connectionString, ssl) {
  const pool = new Pool({ connectionString, ssl, max: 1, connectionTimeoutMillis: 12000 });
  try {
    const r = await pool.query(
      "select current_database() db, current_user usr, (select count(*)::int from information_schema.tables where table_schema='public') tables"
    );
    L(`CONNECT OK [${label}] -> ${JSON.stringify(r.rows[0])}`);
    return true;
  } catch (e) {
    L(`CONNECT FAILED [${label}] -> ${e.code || ""} ${e.message}`);
    return false;
  } finally {
    await pool.end().catch(() => {});
  }
}

// --- Phase 1: the configured DATABASE_URL, exactly as the app opens it ---
for (const fn of ["resolve4", "resolve6"]) {
  try {
    L(`DNS ${fn} -> ${JSON.stringify(await dns[fn](u.hostname))}`);
  } catch (e) {
    L(`DNS ${fn} -> FAILED (${e.code || e.message})`);
  }
}

const port = Number(u.port || 5432);
await new Promise((resolve) => {
  const s = net.connect({ host: u.hostname, port });
  const done = (msg) => { L("TCP " + msg); s.destroy(); resolve(); };
  s.setTimeout(8000);
  s.on("connect", () => done(`connected to ${u.hostname}:${port}`));
  s.on("timeout", () => done("TIMED OUT"));
  s.on("error", (e) => done("ERROR " + e.code + " " + e.message));
});

const stripped = new URL(raw);
["sslmode", "sslrootcert", "sslcert", "sslkey"].forEach((p) => stripped.searchParams.delete(p));

if (await tryConnect("configured URL, app settings", stripped.toString(), { rejectUnauthorized: false })) {
  L("RESULT: database connection SUCCEEDED with the configured DATABASE_URL");
  process.exit(0);
}

L("configured DATABASE_URL failed — probing known Supabase pooler combinations");

// --- Phase 2: probe pooler clusters and username forms ---
// The password is taken from the configured URL, so no secret is hard-coded.
const password = u.password;
const region = process.env.SUPABASE_REGION || "ap-southeast-1";
const clusters = ["aws-0", "aws-1", "aws-2"];
const users = projectRef ? [`postgres.${projectRef}`, "postgres"] : ["postgres"];
const ports = [6543, 5432];

for (const cluster of clusters) {
  const host = `${cluster}-${region}.pooler.supabase.com`;
  for (const p of ports) {
    for (const user of users) {
      const cs = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${p}/postgres`;
      const ok = await tryConnect(`${host}:${p} user=${user}`, cs, { rejectUnauthorized: false });
      if (ok) {
        L(`RESULT: WORKABLE CONNECTION STRING FOUND -> postgresql://${user}:<password>@${host}:${p}/postgres`);
        L(`RESULT: set DATABASE_URL to that (with the real password)`);
        process.exit(0);
      }
    }
  }
}

L("RESULT: every combination failed");
process.exit(0);
