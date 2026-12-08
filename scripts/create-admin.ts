/**
 * Creates (or promotes) the first admin account.
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase' ADMIN_NAME='Dr. Charanjeev Sobti' npm run admin:create
 * Requires NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and DATABASE_URL in the environment.
 */
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, DATABASE_URL: db, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
const name = process.env.ADMIN_NAME ?? "";
if (!url || !key || !db || !email || !password) {
  console.error("Missing env: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD");
  process.exit(1);
}
if (password.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

async function main(url: string, key: string, db: string, email: string, password: string) {
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const client = new pg.Client({ connectionString: db, ssl: process.env.DATABASE_SSL === "disable" ? undefined : { rejectUnauthorized: false } });
  await client.connect();

  let userId: string | undefined;
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (data?.user) userId = data.user.id;
  else {
    const existing = await client.query("select id from auth.users where lower(email) = lower($1)", [email]);
    userId = existing.rows[0]?.id;
    if (!userId) {
      console.error("Could not create user:", error?.message);
      process.exit(1);
    }
    console.log("User already exists — promoting to admin.");
  }
  await client.query(
    `insert into public.staff_profiles (id, email, full_name, role) values ($1, $2, $3, 'admin')
     on conflict (id) do update set role = 'admin', is_active = true, full_name = coalesce(nullif(excluded.full_name, ''), public.staff_profiles.full_name)`,
    [userId, email, name],
  );
  await client.end();
  console.log(`Admin ready: ${email}`);
}

main(url, key, db, email, password).catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
