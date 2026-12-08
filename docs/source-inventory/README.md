# Source inventory of the old website

Audit of https://amulyaclinics.in carried out on 8 December 2026 through the WordPress REST API (`/wp-json/wp/v2/pages|posts|media`), the rendered pages and the Yoast sitemaps.

| File | Contents |
|---|---|
| `PAGES.md` | All 50 URLs (41 pages, 6 posts, archive URLs) with last-modified date, size, duplicate detection and the new URL / redirect |
| `MEDIA.md` | All 81 media files classified: migrated, archived (licence unknown), not migrated (patient imagery) |
| `CLAIMS-FLAGGED.md` | Sentences with prices, EMI/discounts, superlatives, permanence claims, experience figures — none migrated as-is |
| `raw-text/` | Extracted text of every page and post, for the clinic's reference |
| `archived-media/` | The 8 "Untitled design" treatment tiles from the old homepage (stock imagery, licence unconfirmed — not used) |

Findings in brief:

- Every treatment existed twice ("…-in-delhi" and "…-in-patel-nagar-delhi", 98–99 % identical) — consolidated into one URL each.
- Three identical "Facial Liposculpture" posts — consolidated into one article.
- Footer "Privacy & Policy" and "Terms & Conditions" links had no pages; one sitemap URL returned 404; the author archive exposed the web vendor's login slug.
- Experience was stated three different ways (15, 25 and 30+ years); membership of the dissolved Medical Council of India was listed.
- Prices, EMI options, discounts, "best/#1" claims, star-review claims and patient before/after photos were present.
- No clinic timings, registration number or real clinic photographs were published.
