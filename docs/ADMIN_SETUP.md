# Admin setup & staff guide

## First admin

See `docs/DEPLOYMENT.md` → step 3 (`npm run admin:create`). Then sign in at **/admin/login**.

## Roles

| Role | Can do |
|---|---|
| **Admin** | Everything: enquiries (incl. permanent deletion), all content, **clinical approval**, verifying doctor credentials, clinic settings, staff accounts, activity log |
| **Editor** | Treatments, articles, media, doctor profile text, website copy, SEO, approval items. **Cannot** see patient enquiries, approve clinical content or mark credentials verified |
| **Front desk** | Appointment enquiries and contact messages: view, search, update status and notes, export CSV |

Create accounts in **Admin → Staff accounts**. Each person gets their own login; deactivate accounts when someone leaves (their history in the activity log is kept).

## Daily use (front desk)

1. **Overview** shows new enquiries.
2. Open an enquiry → call or WhatsApp the person → set the status (`contacted`, `scheduled`, `closed`, or `spam`) and add a short note. Don't record clinical details in notes.
3. Remember: an online enquiry is **not** a confirmed appointment until the clinic confirms a time with the person.
4. **Export CSV** respects the current filters. Store exports securely and delete them when no longer needed.
5. Erasure requests: an admin can permanently delete an enquiry from its detail page.

## Publishing content

- **Treatments:** the summary and the consultation section are public as soon as a treatment is published. The clinical sections (overview, what's involved, suitability, procedure, benefits, risks, recovery, FAQs) appear only after an **admin** sets *Clinical review → Approved*. If an editor later changes approved clinical text, it automatically goes back to *Pending*.
- **Articles:** visible only when *Published* **and** clinically *Approved*. Each migrated article includes review notes listing claims to check.
- **Doctor profile:** qualifications, memberships, affiliations, experience and registration appear only when an admin ticks *Verified*.
- **Website content:** homepage text, process steps, About page, FAQs and legal pages are edited as simple forms.
- **Media:** upload only real clinic photography with alt text. Mark the licence as confirmed before it can appear publicly. Never upload patient photos, before/after images or AI-generated pictures of people. If an image was AI-edited (e.g. background removed), choose "AI-assisted" and describe the change.

## Approval items

**Admin → Approval items** is the pre-launch checklist (doctor credentials, registration number, timings, legal review, email setup …). Resolve each with a note once confirmed.

## Campaign links and QR codes (v2)

**Admin → Campaign links** (all roles) builds a tracked link for any page, with presets for Google Business Profile, Instagram, Facebook, WhatsApp, YouTube, Google Ads, Meta ads, print QR and email. Copy the link or download a print-ready QR code. Enquiries that arrive through these links show their source in the enquiry, in the CSV export and under **Where enquiries come from** on the Overview page. See `docs/MARKETING.md`.
