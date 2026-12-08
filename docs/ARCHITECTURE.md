# Architecture

## Layout

```
src/
  app/
    (site)/                 public pages (home, about, doctor, treatments, articles, appointment, contact, faqs, legal)
    admin/login             staff sign-in
    admin/(panel)/          dashboard + all admin sections (server components)
    admin/actions/          server actions (auth, enquiries, content, settings/media/users)
    actions/enquiries.ts    public form actions (validation, anti-spam, rate limit, insert, email)
    sitemap.ts robots.ts not-found.tsx layout.tsx globals.css
  components/site/          header, footer, mobile contact bar, hero sculpture (Three.js), treatment finder, map facade, motion primitives, SEO helpers
  components/forms/         appointment + contact forms (useActionState)
  components/admin/         admin UI kit, editors (repeater, markdown, structured content), enquiry views
  content/                  typed seed content: treatments, articles (migrated), clinic/doctor/site copy, bundled media
  lib/
    db.ts                   pg pool + asAnon / asStaff / asSystem transactions
    data/public.ts          cached public reads (unstable_cache + tags) with seed fallback
    auth.ts                 getStaff / requireStaff / role helpers
    supabase/server.ts      cookie-bound auth client, service-role client
    validation.ts email.ts rate-limit.ts markdown.ts metadata.ts structured-data.ts links.ts
    legacy-redirects.ts     generated from the audit
  proxy.ts                  session refresh + login redirect for /admin
supabase/
  migrations/               schema + RLS/views/storage policies
  seed.sql                  generated (npm run db:seed:generate)
  local-test/               LOCAL-ONLY bootstrap + fake auth/storage gateway for tests
scripts/                    inventory builder, article migration, seed generator, create-admin, local test runner
tests/rls, tests/e2e        RLS SQL suite, Playwright end-to-end suite
docs/                       this documentation + source inventory of the old site
```

## Data flow & caching

- Public pages are statically generated with ISR (`revalidate = 3600`). Data comes from `lib/data/public.ts`, which wraps each query in `unstable_cache` with a tag (`treatments`, `articles`, `clinic`, `doctor`, `site-content`, `seo`).
- Admin server actions call `updateTag(tag)` + `revalidatePath(...)`, so edits appear on the live site on the next request (read-your-own-writes).
- Next.js 16 "Cache Components" is intentionally disabled (`cacheComponents: false`); the ISR + tag model is simpler to reason about for a content site. Migrating later means replacing `unstable_cache` with `'use cache'` + `cacheTag`.

## Security model

- **Database roles per request.** The server connects with the pooler credentials and runs each query in a transaction with `SET LOCAL ROLE anon` (public reads) or `SET LOCAL ROLE authenticated` + JWT claims (staff), so the same RLS policies apply as through Supabase's REST API.
- **anon** can read only curated views (`public_treatments`, `public_articles`, `public_clinic_settings`, `public_doctor_profile`) plus `site_content`, `seo_overrides`, `media` and categories. Views mask clinical text until approved and expose only verified credentials. anon has **no** access to enquiries.
- **Enquiries** are inserted by the server (`asSystem`) only after zod validation, a honeypot field, a time-trap, and a Postgres-backed rate limit keyed on a salted IP hash (raw IPs are never stored).
- **Staff** authorisation is checked three times: the proxy (signed-in), `requireStaff(roles)` in every page/action, and RLS policies in the database (e.g. editors physically cannot read enquiries; only admins can approve clinical content — enforced by a trigger).
- **Cookies:** Supabase session cookies are httpOnly, SameSite=Lax, Secure in production.
- **Uploads:** server-side size limit (8 MB), magic-byte type detection (JPEG/PNG/WebP/AVIF only; SVG excluded), random file names, mandatory alt text and licence status, provenance note for AI-assisted edits.
- **Headers:** strict CSP (`frame-ancestors 'none'`, no third-party scripts), HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy; `/admin` is `noindex` and `no-store`.
- **Markdown** from the admin is sanitised with DOMPurify (allow-list of tags/attributes).
- **CSV exports** neutralise spreadsheet formula injection.
- **Audit log** (trigger-based) records actor, action and record id — never enquiry contents.
- **Logging** never includes form contents; only error categories.

## Design system

- Palette: deep forest teal (`forest-950 #0b211d` → `forest-100`), ivory/paper backgrounds, bronze/champagne accents (`bronze-500 #a8794a`, `bronze-300 #c9a97a`), charcoal ink. Tokens live in `globals.css` (`@theme`).
- Type: Instrument Serif for display (with italic accents), Manrope for text. Fluid sizes `text-display`, `text-headline`, `text-title`.
- Motifs: arch-shaped portrait frames, hairline grids, deterministic contour-line artwork per treatment (`ContourArt`) instead of stock photos, slow-drawing flow lines.
- Motion: word-by-word heading reveals, in-view fades, subtle image parallax, spring "limelight" nav indicator, spotlight hover in the treatment index, clip-path mobile menu. All motion respects `prefers-reduced-motion`.
- 3D: one Three.js sculptural form behind the hero portrait. Displacement runs in a vertex shader; it loads after idle, only on ≥640 px screens, pauses off-screen, and falls back to a static SVG.
- Component patterns were informed by 21st.dev references (Background Paths, Spotlight Card, Limelight Nav, shader heroes) and rebuilt from scratch to fit this brand rather than copied.

## Imagery

- Doctor portraits and the consultation photo are the clinic's own images from the old site (plus a higher-resolution original supplied by the client).
- The hero cut-out was produced with **Higgsfield's background-removal tool** from the original portrait. No generative changes were made to the person; it is recorded in the media library as `ai_assisted` with a provenance note.
- No AI-generated people, stock models or patient photographs are used anywhere.
