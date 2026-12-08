# Compliance notes

This is a technical summary to support the clinic's own legal and professional review — it is not legal advice.

## NMC Guidelines on Ethical Advertising and Public Communication (6 October 2026)

The National Medical Commission issued these guidelines on 6 October 2026 (Ethics & Medical Registration Board public notice No. R-13014/01/2024-Ethics), effective on publication. The website was built to avoid the categories the brief identified:

| Risk | How the build handles it |
|---|---|
| Testimonials, reviews, endorsements | None published. The old "999+ people helped", "thousands of happy patients" and "hundreds of 5-star reviews" claims were removed. No review widgets. |
| Superlatives ("best", "#1", "leading") | Removed from all migrated text and metadata (old title was "#1 Cosmetic & Plastic Surgery in Delhi"). |
| Guaranteed outcomes / success rates | Not stated. Treatment templates include "results vary and cannot be guaranteed". |
| Before/after images | 26+ patient images were not migrated; `/result-gallery/` redirects to `/treatments`. |
| Prices, EMI, discounts, urgency | Not migrated. Fees "are discussed after consultation". |
| AI-generated people | None. The only AI-assisted asset (background removal on the real portrait) is labelled with provenance in the media library. |
| Unverified credentials | Stored but hidden until an admin marks each item verified. Registration number is an approval item. |
| Clinical claims | All clinical sections are drafts hidden until Dr. Sobti approves them in admin. |

Recommended: have the clinic's adviser review the final public copy against the full guidelines before launch (approval item).

### Images and AI-generated content (v2 redesign)

- The only photographs of a person are real photographs of Dr. Sobti. In one, the plain wall behind him was recoloured to the site palette by colour keying; he is not altered. Earlier, a background was removed with Higgsfield's background-removal tool, with no generative change.
- All other images are AI-generated still lifes (Higgsfield, December 2026) of sculpture, instruments, fabric and a seedling. They show no real person, no patient, no result and no clinic room, so they cannot be read as clinical evidence.
- Each AI image is stored in the media library with `source = ai_assisted` and a provenance note, disclosed in the footer on every page and listed on `/image-credits`, in line with the guidelines' source-marking expectation for AI-generated or AI-altered promotional material.
- The 3D face on the home page is driven by an AI-generated depth map of an abstract sculpted face, not a person.
- The clinic should confirm this approach in the launch checklist (item: *Approve the AI-generated illustrations and their disclosure*).

### Marketing features

- Patient guides contain general information only, with no outcome claims, prices or references to the clinic's results. They are listed for clinical review.
- Campaign tracking records only campaign labels, the referring site and the landing page; it is disclosed in the privacy notice.
- Analytics is off by default. If enabled, Plausible runs cookieless; Google Analytics loads only after consent, with advertising features off. No advertising pixel is installed, by design.

## Digital Personal Data Protection Act, 2023 & Rules — readiness

- **Notice at collection:** both forms show a plain-language notice and require an explicit acknowledgement; the notice version is stored with each enquiry.
- **Data minimisation:** forms collect only contact details, treatment of interest, preferred date/time and an optional short message. They explicitly ask people not to send medical records, diagnoses or photographs. No file uploads on public forms.
- **Purpose limitation:** data used only to respond to the enquiry; no marketing, analytics or advertising cookies; Google Maps loads only on request.
- **Access control:** role-based access (front desk / editor / admin) enforced in the database with RLS; editors cannot see patient contact data.
- **Retention & erasure:** configurable retention (default 365 days) with a purge function (schedule daily via pg_cron) and per-record permanent deletion for erasure requests.
- **Security safeguards:** encrypted transport (HSTS), httpOnly session cookies, rate limiting, audit log without patient data, no sensitive data in logs, least-privilege keys (service role server-only).
- **To do before launch (approval items):** legal review of the privacy policy, appoint a grievance contact, confirm processors (Supabase, Vercel, email provider) and data-processing terms, and confirm the cross-border transfer position for the chosen hosting regions (Mumbai regions recommended).

## Accessibility

Semantic landmarks, one `h1` per page, labelled form controls with inline errors (`aria-invalid`, `role="alert"`), visible focus styles, skip-to-content link, alt text required for uploads, colour contrast designed for WCAG AA on body text, and full `prefers-reduced-motion` support.
