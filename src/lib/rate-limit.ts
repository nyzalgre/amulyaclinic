import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { asSystem } from "./db";
import { env, hasDatabase } from "./env";

const memory = new Map<string, { n: number; reset: number }>();

/** Client key = salted SHA-256 of the IP. Raw IPs are never stored or logged. */
export async function clientKey(scope: string) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
  const salt = env.RATE_LIMIT_SALT ?? "dev-only-salt-change-me";
  return `${scope}:${createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32)}`;
}

/** Returns true when allowed. Uses Postgres (shared across serverless instances) when available. */
export async function rateLimit(scope: string, max: number, windowSeconds: number) {
  const key = await clientKey(scope);
  if (hasDatabase) {
    const row = await asSystem((db) =>
      db.one<{ allowed: boolean }>("select public.consume_rate_limit($1, $2, $3) as allowed", [key, max, windowSeconds]),
    );
    return Boolean(row?.allowed);
  }
  const now = Date.now();
  const cur = memory.get(key);
  if (!cur || cur.reset < now) {
    memory.set(key, { n: 1, reset: now + windowSeconds * 1000 });
    return true;
  }
  cur.n += 1;
  return cur.n <= max;
}
