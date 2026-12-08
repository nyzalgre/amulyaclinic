import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { env } from "./env";

/**
 * Server-side Postgres access (Supabase Postgres via the connection pooler in production).
 *
 * - `asAnon` / `asStaff` run queries inside a transaction with `SET LOCAL ROLE` and the
 *   Supabase JWT claim settings, so Row Level Security policies are enforced exactly as
 *   they would be for PostgREST requests.
 * - `asSystem` runs as the connection owner and is used only for narrowly scoped server
 *   tasks (inserting validated enquiries, rate limiting, seeding).
 */
const globalForPg = globalThis as unknown as { __amulyaPool?: Pool };

function pool(): Pool {
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!globalForPg.__amulyaPool) {
    globalForPg.__amulyaPool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 10_000,
      ssl: env.DATABASE_SSL === "require" ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalForPg.__amulyaPool;
}

export type Db = {
  query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]): Promise<T[]>;
  one<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]): Promise<T | null>;
};

const wrap = (c: PoolClient): Db => ({
  async query<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    return (await c.query<T>(sql, params)).rows;
  },
  async one<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T | null> {
    return ((await c.query<T>(sql, params)).rows[0] as T | undefined) ?? null;
  },
});

async function tx<T>(setup: (c: PoolClient) => Promise<void>, fn: (db: Db) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    await setup(client);
    const result = await fn(wrap(client));
    await client.query("commit");
    return result;
  } catch (e) {
    await client.query("rollback").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

export function asAnon<T>(fn: (db: Db) => Promise<T>) {
  return tx(async (c) => {
    await c.query("set local role anon");
    await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]);
  }, fn);
}

export function asStaff<T>(userId: string, fn: (db: Db) => Promise<T>) {
  return tx(async (c) => {
    await c.query("set local role authenticated");
    await c.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [
      JSON.stringify({ sub: userId, role: "authenticated" }),
      userId,
    ]);
  }, fn);
}

export function asSystem<T>(fn: (db: Db) => Promise<T>) {
  return tx(async () => {}, fn);
}
