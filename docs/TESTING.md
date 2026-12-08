# Testing

## One command

```bash
npm run test:local
```

Requirements: a **local** PostgreSQL 15+ server with `pgcrypto` (the script creates a throw-away database `amulya_test`), Node 20+, Python 3 with Playwright (`pip install playwright`) and Google Chrome.

The pipeline:

1. **ESLint** and **TypeScript** (`--noEmit`).
2. **Fresh database:** regenerates `supabase/seed.sql`, recreates `amulya_test`, applies `supabase/local-test/bootstrap.sql` (minimal stand-ins for Supabase's `auth`/`storage` schemas and roles), both migrations and the seed.
3. **RLS suite** (`tests/rls/rls_test.sql`, 13 checks): anon cannot read base tables or enquiries; public views mask unapproved clinical text and unverified credentials; editors can't see enquiries or approve; front desk can't edit content; editing approved text resets review; privileged functions are protected; no patient data in the audit log; no role self-escalation.
4. **Production build** (`next build`).
5. Starts the app and `supabase/local-test/fake-gateway.mjs` — a small local stand-in for Supabase Auth and Storage endpoints so the real `@supabase/ssr` / `supabase-js` code paths run without Docker. **Testing only; never deployed.**
6. **Browser end-to-end suite** (`tests/e2e/run_e2e.py`, 29 checks) — every public page including the patient guides and image credits (one `h1`, title, canonical, description), generated share images, `llms.txt`, procedure and FAQ structured data, all 19 treatment pages, every internal link, 7 legacy redirects, 404, sitemap/robots/JSON-LD/security headers, image loading + alt text, form validation, appointment and contact submissions persisted to Postgres, bot time-trap, campaign attribution stored with an enquiry and reported as its channel, the admin campaign-link and QR builder, admin privacy and login, enquiry status/notes/search/CSV, treatment create/edit/approve/delete, article publishing, website copy editing, clinic settings, doctor verification, media upload + file-type rejection, SEO overrides, approval items, role-based access with a second account, activity log, sign-out, responsive layouts at 375/768/1440 px with no horizontal overflow, and no console errors.

Screenshots are written to `/tmp/amulya-shots` (override with `SHOTS_DIR`).

Last run (8 Dec 2026, after the v2 redesign): **lint ✓, typecheck ✓, build ✓, RLS 13/13, end-to-end 29/29.**

Pages are awaited with `load` rather than `networkidle`: Next.js keeps low-priority prefetch and cache-revalidation requests running in the background, which Playwright otherwise waits on indefinitely.

## Not covered by automated tests

- Real Supabase Auth/Storage behaviour (rate limits, email confirmation, MFA) — verify on a Supabase staging project before launch.
- Actual email delivery (provider is pluggable; test with your Resend/SMTP account).
- Visual review on real iOS Safari / Android Chrome devices.
- Accessibility audit with a screen reader (the build follows semantic HTML, labelled controls, focus styles, skip link and reduced-motion support, but a manual audit is recommended).
