/**
 * Build-time database diagnostic.
 *
 * Runs during `npm run build` on the Vercel build image, which has unrestricted
 * outbound internet access. This lets us verify the DATABASE_URL that the app
 * will use at runtime, and prints the result into the build log.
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

L(`host=${u.hostname} port=${u.port || 5432} user=${u.username} database=${u.pathname.slice(1)}`);
L(`password present=${u.password ? "yes (len " + u.password.length + ")" : "NO"} query="${u.search}"`);

// 1. DNS — does the hostname resolve to IPv4? (Vercel lambdas commonly cannot
//    reach IPv6-only hosts, which is the classic Supabase-on-Vercel failure.)
for (const fn of ["resolve4", "resolve6"]) {
  try {
    const addrs = await dns[fn](u.hostname);
    L(`DNS ${fn} -> ${JSON.stringify(addrs)}`);
  } catch (e) {
    L(`DNS ${fn} -> FAILED (${e.code || e.message})`);
  }
}

// 2. Raw TCP reachability
const port = Number(u.port || 5432);
await new Promise((resolve) => {
  const s = net.connect({ host: u.hostname, port });
  const done = (msg) => { L("TCP " + msg); s.destroy(); resolve(); };
  s.setTimeout(8000);
  s.on("connect", () => done(`connected to ${u.hostname}:${port}`));
  s.on("timeout", () => done("TIMED OUT"));
  s.on("error", (e) => done("ERROR " + e.code + " " + e.message));
});

// 3. Real pg connection, exactly as the app opens it
const stripped = new URL(raw);
["sslmode", "sslrootcert", "sslcert", "sslkey"].forEach((p) => stripped.searchParams.delete(p));

const variants = [
  { label: "app settings (ssl rejectUnauthorized:false, sslmode stripped)", cfg: { connectionString: stripped.toString(), ssl: { rejectUnauthorized: false } } },
  { label: "no explicit ssl option, sslmode stripped", cfg: { connectionString: stripped.toString() } },
];

for (const v of variants) {
  const pool = new Pool({ ...v.cfg, max: 1, connectionTimeoutMillis: 15000 });
  try {
    const r = await pool.query(
      "select current_database() db, current_user usr, (select count(*)::int from information_schema.tables where table_schema='public') tables"
    );
    L(`CONNECT OK [${v.label}] -> ${JSON.stringify(r.rows[0])}`);
    await pool.end();
    L("RESULT: database connection SUCCEEDED");
    process.exit(0);
  } catch (e) {
    L(`CONNECT FAILED [${v.label}] -> ${e.code || ""} ${e.message}`);
  } finally {
    await pool.end().catch(() => {});
  }
}

L("RESULT: database connection FAILED with every variant");
process.exit(0);
