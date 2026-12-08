# Deployment

Recommended: **Supabase** (Mumbai region, `ap-south-1`) for database/auth/storage and **Vercel** (region `bom1`) for the Next.js app. Any Node 20+ host that supports Next.js works.

## 1. Supabase project

1. Create a project in the **ap-south-1 (Mumbai)** region. Save the database password.
2. **SQL Editor** → run, in order:
   - `supabase/migrations/20261208000100_core_schema.sql`
   - `supabase/migrations/20261208000200_security.sql`
   - `supabase/seed.sql`

   Or with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push` and run the seed file.
3. **Authentication → Providers → Email:** keep email/password enabled, **disable "Allow new users to sign up"** (staff accounts are created by an admin only). Set a minimum password length of 12.
4. **Authentication → URL configuration:** Site URL = `https://amulyaclinics.in`.
5. Optional but recommended: **Authentication → MFA** — enable TOTP for admin accounts.
6. Storage: the migration creates the public `media` bucket (8 MB limit, JPEG/PNG/WebP/AVIF only).

## 2. Environment variables

Copy every key from `.env.example` into Vercel → Project → Settings → Environment Variables (Production and Preview). Notes:

- `DATABASE_URL` — use the **Transaction pooler** string (port 6543). The app connects as `postgres` and switches to the `anon` / `authenticated` role per request so RLS applies.
- `SUPABASE_SERVICE_ROLE_KEY` — server only. Never prefix with `NEXT_PUBLIC_`.
- `RATE_LIMIT_SALT` — `openssl rand -hex 32`.
- Email: set `EMAIL_PROVIDER=resend` + `RESEND_API_KEY` (verify the sending domain in Resend) or `smtp` + SMTP credentials. Then add recipients in **Admin → Clinic settings**.

## 3. Deploy

```bash
npm run check          # lint + typecheck + build locally first
vercel --prod          # or connect the Git repository in the Vercel dashboard
```

Then create the first admin from your machine (uses the production env values):

```bash
NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… DATABASE_URL=… \
ADMIN_EMAIL=… ADMIN_PASSWORD='long passphrase' ADMIN_NAME='Dr. Charanjeev Sobti' npm run admin:create
```

## 4. Data retention (DPDP readiness)

Schedule the purge of closed/spam enquiries older than the retention period (default 365 days, editable in Clinic settings). In Supabase → Database → Extensions enable `pg_cron`, then:

```sql
select cron.schedule('purge-expired-enquiries', '30 2 * * *', $$select public.purge_expired_enquiries()$$);
```

Admins can also run it manually from **Clinic settings**.

## 5. Domain cut-over

1. Lower the DNS TTL a day before.
2. Point `amulyaclinics.in` (and `www`) to Vercel; set the apex as primary and redirect `www`.
3. Spot-check redirects (`docs/REDIRECTS.md`), e.g. `/gynecomastia-surgery-in-delhi-ncr/` → `/treatments/gynecomastia-surgery`.
4. In Google Search Console: submit `https://amulyaclinics.in/sitemap.xml`, and use URL Inspection on a few old URLs.
5. Keep the WordPress database export as an archive; do not leave the old site publicly reachable on another domain (duplicate content).

## 6. Backups & monitoring

- Supabase Pro includes daily backups; enable Point-in-Time Recovery if budget allows.
- Use Vercel Analytics *only* after updating the privacy policy (the site currently uses no analytics or advertising cookies).
- Server logs never include enquiry contents — only error categories.
