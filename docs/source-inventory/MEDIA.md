# Media inventory — amulyaclinics.in

81 attachments were catalogued from `/wp-json/wp/v2/media` (all files under `/wp-content/uploads/`). Each file was viewed in a contact sheet before deciding what to migrate. Dimensions are the original file's pixel size.

## Migrated into the new site

| Old file | Size | What it is | New location | Notes |
|---|---|---|---|---|
| `2025/09/Amulya-Clinic-Logo.png` (also `2025/10/…png`, `…webp`) | 240×71 | Clinic wordmark | `public/brand/amulya-clinic-logo.png` | Only a 240 px raster exists. **Approval item:** request the original vector/high-resolution logo from the clinic. The site header uses this file; an accessible text lockup is used where the raster would be blurry. |
| `2025/09/dr.-charanjeev-sobti.jpg` | 773×819 | Real portrait of Dr. Sobti | `public/images/doctor/dr-charanjeev-sobti-portrait.jpg` | Original kept unaltered. |
| Same photo, background removed with **Higgsfield** (background remover, no generative changes) | 773×819 RGBA | Cut-out portrait used in the hero | `public/images/doctor/dr-charanjeev-sobti-cutout.webp` | Background removal only — face, clothing and proportions untouched. Recorded in the media table as `ai_assisted` with a provenance note. |
| Higher-resolution original of the same portrait supplied by the client in chat | 1080×1298 | Real portrait | `public/images/doctor/dr-charanjeev-sobti-portrait-hires.jpg` | Used on the doctor profile page. |
| `2025/12/Dr-Sobti.png` | 1600×900 | Real photo of Dr. Sobti at his consultation desk | `public/images/doctor/dr-sobti-consultation.webp` | Converted to WebP (visually lossless, q≈90). |

## Archived, not used publicly (licence or compliance unverified)

| Old file(s) | What they are | Decision |
|---|---|---|
| `2025/12/Untitled-design-1…8.png`, `2025/12/2-1024x1024.png`, `2025/12/2.png`, `2025/12/3.png`, `2025/12/breast-lift-surgery-cost-in-delhi.png` | Circular crops of stock models used as homepage treatment tiles (some show bare torsos / cleavage) | Downloaded to `docs/source-inventory/archived-media/` for reference. **Not used**: licence unknown, and they are generic stock imagery rather than clinic assets. The new treatment cards use abstract, brand-coloured artwork instead. Clinic can re-enable any of them through the media library once a licence is confirmed. |
| `2025/09/Brest.png`, `Hair-Transplant-icon.png`, `buttock-icon.png`, `chick-icon.png`, `body-icon.png`, `tummy-tuck-icon-1.png`, `Mommy-Makeover-1.png`, `liposuction-icon.png`, `gynecomastia-icon-1.png` (90×90) | Stock-photo "icons" | Not migrated. |
| `2025/09/*-surgery-in-delhi.(jpg/png/webp)`, `Face-Surgery.png`, `Image-Nature.jpg`, `Nose-1.jpg`, `nose-2.jpg`, `Dimple-Creation-surgery-in-Delhi.webp`, `Cleft-Lip-Surgery-in-Delhi.webp` etc. | Stock models on treatment pages | Not migrated — licence unknown. |
| `2025/09/Amulya-Clinic-Background.png` (1600×453) | Operating-theatre photo with logo overlay | Not migrated. Appears to be stock; **approval item** to confirm whether it shows the clinic's own facility. |
| `2025/09/Full-Face-Sculpting-in-Delhi.png`, `2025/12/Female-Hair-Transplants-…png`, `2026/03/Midface-Thread-Lift-scaled.png` | Blog featured images built from stock models | Not migrated. Articles use typographic covers until the clinic provides cleared imagery. |

## Not migrated — patient imagery (compliance)

| Old file(s) | What they are |
|---|---|
| `2026/01/BEFORE-1.png` … `BEFORE-20.png` (1080×1350) | Patient before/after composites (face, nose, eyes, chest, abdomen) from the Result Gallery |
| `2025/12/gynecomastia-surgery-*.jpeg` (6 files, 1600×2110) | Patient chest photographs |
| `2025/09/gynecomastia-before-image.jpg`, `gynecomastia-after-image.jpg` | Patient before/after |
| `2025/11/Breast-Augmentation-Before-and-After-Photo.png`, `2026/01/Liposuction-Surgery-Before-And-After-Photos.jpg`, `2026/01/Tattoo-Removal-Before-And-After-Pictures.png`, `2026/01/Hair-Transplant-In-Delhi-NCR.jpg` | Before/after images on treatment pages |

These were **not downloaded and not migrated**. Publishing promotional before/after galleries requires a verified lawful basis under the NMC guidance on advertising and public communication, the DPDP Act, and written patient consent — and consent alone does not make promotional use permissible. The `/result-gallery/` URL now redirects to `/treatments`.

## Other observations

- No genuine photographs of the clinic premises, reception or facilities were found on the site. **Approval item:** commission or supply real clinic photography.
- Alt text was missing on most images (only ~20 of 81 had any).
- Author archive `/author/doctor-shashwatsoft-com/` exposes the web vendor's login/email-style slug — removed in the new build.
