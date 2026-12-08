# Amulya Clinic — website & clinic admin

Production website and private admin dashboard for **Amulya Clinic**, 28/27, Block 28, East Patel Nagar, New Delhi 110008 (lead surgeon: Dr. Charanjeev Sobti). It replaces the WordPress site at amulyaclinics.in.

- **Public site:** home, about, doctor profile, 19 treatment pages, articles, appointment request, contact, FAQs, privacy policy, terms, medical disclaimer, custom 404.
- **Admin (`/admin`):** appointment enquiries and contact messages (status, notes, search, date filters, CSV export, erasure), treatments, articles, media library, doctor profile, website copy, SEO, clinic settings, approval items, staff accounts with roles, activity log.
- **Compliance by design:** clinical text, doctor credentials and articles are hidden publicly until an admin verifies them; no testimonials, ratings, before/after galleries, prices or invented facts.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, ISR + tag revalidation), React 19, TypeScript |
| Styling / motion | Tailwind CSS 4, Motion (Framer Motion), Three.js (one lazy-loaded hero element with static fallback) |
| Data | Supabase Postgres with Row Level Security, accessed server-side via `pg` with per-request roles |
| Auth | Supabase Auth (email + password), httpOnly cookies via `@supabase/ssr`, role checks on every admin page/action |
| Storage | Supabase Storage (`media` bucket) for admin uploads |
| Email | Pluggable: Resend, SMTP or none |
| Fonts | Instrument Serif + Manrope, self-hosted (no Google Fonts requests) |

## Quick start (development)

```bash
npm install
cp .env.example .env.local        # fill in Supabase values
# apply supabase/migrations/*.sql then supabase/seed.sql to your Supabase project (see docs/DEPLOYMENT.md)
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-passphrase' ADMIN_NAME='Your Name' npm run admin:create
npm run dev                        # http://localhost:3000, admin at /admin
```

Without `DATABASE_URL` the public site still renders from the typed seed content (useful for design previews); forms then show a "please call" message instead of pretending to submit.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` / `check` | ESLint, TypeScript, both + production build |
| `npm run db:seed:generate` | Regenerate `supabase/seed.sql` from `src/content/*` |
| `npm run admin:create` | Create or promote the first admin |
| `npm run test:rls` | 13 Row-Level-Security tests against a local Postgres |
| `npm run test:local` | Full pipeline: lint → typecheck → fresh local DB → RLS tests → build → 29 browser end-to-end tests |

## Design and marketing (v2, December 2026)

- **Design system:** "Porcelain and lagoon", built from the logo's own aqua: Bodoni Moda headings, Hanken Grotesk text, sculpture photography and the surgeon's dashed marking line as the one graphic device. See `docs/DESIGN.md`.
- **3D:** the home-page face relief (`src/components/site/FaceRelief.tsx`) is a three.js bas-relief driven by a depth map. It loads only near the viewport, renders on demand and falls back to a photograph without WebGL.
- **Imagery:** real photographs of Dr. Sobti plus AI-generated still lifes with no people, recorded in the media library with provenance and disclosed on `/image-credits`.
- **Marketing:** patient guides, generated share images, procedure/FAQ schema, `llms.txt`, enquiry source tracking, an admin campaign-link and QR builder, and optional consent-gated analytics. See `docs/MARKETING.md`.

## Documentation

- `docs/DEPLOYMENT.md` — Supabase + Vercel deployment, domain cut-over, cron for data retention
- `docs/ADMIN_SETUP.md` — first admin, roles, day-to-day use for clinic staff
- `docs/TESTING.md` — how the test-suite works and what it covers
- `docs/ARCHITECTURE.md` — code layout, data flow, security model, design system
- `docs/COMPLIANCE.md` — NMC advertising guidelines, DPDP Act readiness, what was deliberately not migrated
- `docs/SITEMAP.md` — every page of the new site
- `docs/REDIRECTS.md` — 49 permanent redirects from old WordPress URLs
- `docs/source-inventory/` — audit of the old site: every page (`PAGES.md`), every image (`MEDIA.md`), flagged claims (`CLAIMS-FLAGGED.md`) and the extracted text of every page (`raw-text/`)

## Before launch

Open **Admin → Approval items**. It lists 20 items the clinic must confirm (qualifications, registration number, timings, legal review, etc.). Nothing on that list was invented on the website.




