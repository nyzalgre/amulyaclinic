// LOCAL TESTING ONLY. A tiny stand-in for the parts of Supabase Auth (GoTrue) and Storage
// that this app calls, backed by the local Postgres `auth.users` table and a temp folder.
// It lets the real application code (supabase-js, @supabase/ssr) be exercised end-to-end
// without Docker. Never deploy this — production uses real Supabase.
//
//   node supabase/local-test/fake-gateway.mjs      (env: DATABASE_URL, JWT_SECRET, SERVICE_KEY, PORT)
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const PORT = Number(process.env.PORT ?? 54321);
const SECRET = process.env.JWT_SECRET ?? "local-test-secret-local-test-secret";
const SERVICE_KEY = process.env.SERVICE_KEY ?? "local-service-role-key";
const STORE = process.env.STORAGE_DIR ?? "/tmp/amulya-storage";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
fs.mkdirSync(STORE, { recursive: true });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const sign = (payload) => {
  const h = b64({ alg: "HS256", typ: "JWT" });
  const p = b64(payload);
  return `${h}.${p}.${crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url")}`;
};
const verify = (token) => {
  const [h, p, s] = String(token ?? "").split(".");
  if (!s) return null;
  const good = crypto.createHmac("sha256", SECRET).update(`${h}.${p}`).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(good), Buffer.from(s.padEnd(good.length).slice(0, good.length)))) return null;
  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  return claims.exp * 1000 > Date.now() ? claims : null;
};
const userJson = (u) => ({
  id: u.id, aud: "authenticated", role: "authenticated", email: u.email, email_confirmed_at: u.created_at,
  app_metadata: { provider: "email" }, user_metadata: u.raw_user_meta_data ?? {}, created_at: u.created_at, updated_at: u.updated_at,
});
const session = (u) => {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: sign({ sub: u.id, email: u.email, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 }),
    token_type: "bearer", expires_in: 3600, expires_at: now + 3600,
    refresh_token: sign({ sub: u.id, typ: "refresh", iat: now, exp: now + 86400 * 7 }),
    user: userJson(u),
  };
};
const send = (res, code, body, headers = {}) => {
  res.writeHead(code, { "content-type": "application/json", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const readBody = (req) => new Promise((r) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => r(Buffer.concat(c))); });
const bearer = (req) => (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
const safePath = (p) => {
  const full = path.resolve(STORE, p);
  if (!full.startsWith(path.resolve(STORE) + path.sep)) throw new Error("bad path");
  return full;
};

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const p = url.pathname;
    if (req.method === "OPTIONS") return send(res, 204);

    if (p === "/auth/v1/token" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)).toString() || "{}");
      if (url.searchParams.get("grant_type") === "password") {
        const { rows } = await pool.query(
          "select * from auth.users where lower(email) = lower($1) and encrypted_password = crypt($2, encrypted_password)", [body.email, body.password]);
        if (!rows[0]) return send(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials", code: "invalid_credentials" });
        return send(res, 200, session(rows[0]));
      }
      if (url.searchParams.get("grant_type") === "refresh_token") {
        const c = verify(body.refresh_token);
        if (!c || c.typ !== "refresh") return send(res, 400, { error: "invalid_grant", error_description: "Invalid Refresh Token" });
        const { rows } = await pool.query("select * from auth.users where id = $1", [c.sub]);
        return rows[0] ? send(res, 200, session(rows[0])) : send(res, 400, { error: "invalid_grant" });
      }
      return send(res, 400, { error: "unsupported_grant_type" });
    }
    if (p === "/auth/v1/user" && req.method === "GET") {
      const c = verify(bearer(req));
      if (!c || c.typ === "refresh") return send(res, 401, { code: 401, msg: "invalid JWT" });
      const { rows } = await pool.query("select * from auth.users where id = $1", [c.sub]);
      return rows[0] ? send(res, 200, userJson(rows[0])) : send(res, 401, { msg: "user not found" });
    }
    if (p === "/auth/v1/logout") return send(res, 204);
    if (p === "/auth/v1/admin/users" && req.method === "POST") {
      if (bearer(req) !== SERVICE_KEY) return send(res, 401, { msg: "service role required" });
      const body = JSON.parse((await readBody(req)).toString());
      try {
        const { rows } = await pool.query(
          "insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, crypt($2, gen_salt('bf')), $3) returning *",
          [body.email, body.password, body.user_metadata ?? {}]);
        return send(res, 200, userJson(rows[0]));
      } catch {
        return send(res, 422, { code: 422, msg: "A user with this email address has already been registered" });
      }
    }

    // Storage
    const pub = p.match(/^\/storage\/v1\/object\/public\/([a-z0-9-]+)\/(.+)$/);
    if (pub && req.method === "GET") {
      const file = safePath(`${pub[1]}/${decodeURIComponent(pub[2])}`);
      if (!fs.existsSync(file)) return send(res, 404, { error: "not found" });
      const ext = path.extname(file).slice(1);
      res.writeHead(200, { "content-type": { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" }[ext] ?? "application/octet-stream" });
      return fs.createReadStream(file).pipe(res);
    }
    const obj = p.match(/^\/storage\/v1\/object\/([a-z0-9-]+)\/(.+)$/);
    if (obj && (req.method === "POST" || req.method === "PUT")) {
      if (bearer(req) !== SERVICE_KEY) return send(res, 403, { error: "Unauthorized" });
      const file = safePath(`${obj[1]}/${decodeURIComponent(obj[2])}`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, await readBody(req));
      return send(res, 200, { Key: `${obj[1]}/${obj[2]}`, Id: crypto.randomUUID() });
    }
    const del = p.match(/^\/storage\/v1\/object\/([a-z0-9-]+)\/?$/);
    if (del && req.method === "DELETE") {
      if (bearer(req) !== SERVICE_KEY) return send(res, 403, { error: "Unauthorized" });
      const { prefixes = [] } = JSON.parse((await readBody(req)).toString() || "{}");
      for (const pre of prefixes) fs.rmSync(safePath(`${del[1]}/${pre}`), { force: true });
      return send(res, 200, prefixes.map((name) => ({ name })));
    }
    send(res, 404, { error: `fake-gateway: no route for ${req.method} ${p}` });
  } catch (e) {
    send(res, 500, { error: String(e?.message ?? e) });
  }
}).listen(PORT, () => console.log(`fake supabase gateway on :${PORT}`));
