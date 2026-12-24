import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

/**
 * Hosted PostgreSQL providers (Supabase, Neon, …) require TLS. Local dev
 * databases usually do not, so TLS is only enabled when the connection string
 * asks for it or points at a non-local host. Certificate chain validation is
 * relaxed because managed providers commonly present an intermediate chain the
 * default trust store rejects.
 */
function requiresSsl(connectionString: string): boolean {
  if (/sslmode=(require|verify-ca|verify-full)/i.test(connectionString)) return true;
  try {
    const { hostname } = new URL(connectionString);
    return hostname !== "localhost" && hostname !== "127.0.0.1" && hostname !== "::1" && hostname !== "";
  } catch {
    return false;
  }
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    ssl: requiresSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
    // Serverless invocations are short-lived: keep the pool small and let idle
    // connections go quickly instead of exhausting the provider's limit.
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
  });

// Reuse the pool across hot reloads in dev and across warm invocations in
// serverless runtimes (avoids leaking connections on every request).
globalForDb.__arenaNextJsPostgresqlPool = pool;

export const db = drizzle(pool);
