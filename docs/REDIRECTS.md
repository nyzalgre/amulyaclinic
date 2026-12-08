# Redirect map

All redirects are permanent (`permanent: true` → HTTP 308, treated like 301 by search engines) and are defined in `src/lib/legacy-redirects.ts` (generated) and wired in `next.config.ts`. Trailing-slash variants are covered because Next.js normalises the trailing slash before matching.

Why URLs change: the old site published two near-identical pages per treatment ("…-in-delhi" and "…-in-patel-nagar-delhi", some with typos such as `pate-nagar` and `patel-nagardelhi`). Both versions now consolidate into one clean canonical URL per treatment, which removes duplicate content.

| From | To |
|---|---|
| `/gynecomastia-surgery-in-patel-nagar-delhi` | `/treatments/gynecomastia-surgery` |
| `/gynecomastia-surgery-in-delhi-ncr` | `/treatments/gynecomastia-surgery` |
| `/hair-transplant-in-patel-nagar-delhi` | `/treatments/hair-transplant` |
| `/hair-transplant-in-delhi-india` | `/treatments/hair-transplant` |
| `/six-pack-abs-surgery-in-patel-nagar-delhi` | `/treatments/six-pack-abs-creation` |
| `/six-pack-abs-surgery-in-delhi-india` | `/treatments/six-pack-abs-creation` |
| `/breast-augmentation-surgery-in-patel-nagar-delhi` | `/treatments/breast-augmentation` |
| `/breast-augmentation-surgery-in-delhi` | `/treatments/breast-augmentation` |
| `/tattoo-removal-in-patel-nagar-delhi` | `/treatments/tattoo-removal` |
| `/tattoo-removal-in-delhi-india` | `/treatments/tattoo-removal` |
| `/av-fistula-surgery-in-patel-nagar-delhi` | `/treatments/av-fistula-surgery` |
| `/av-fistula-surgery-in-delhi-india` | `/treatments/av-fistula-surgery` |
| `/hymenoplasty-surgery-in-patel-nagar-delhi` | `/treatments/hymenoplasty` |
| `/hymenoplasty-surgery-in-delhi` | `/treatments/hymenoplasty` |
| `/buccal-fat-removal-surgery-in-patel-nagar-delhi` | `/treatments/buccal-fat-removal` |
| `/buccal-fat-removal-surgery-in-delhi` | `/treatments/buccal-fat-removal` |
| `/chin-augmentation-surgery-in-delhi-patel-nagar` | `/treatments/chin-augmentation` |
| `/chin-augmentation-surgery-in-delhi` | `/treatments/chin-augmentation` |
| `/rhinoplasty-surgery-in-patel-nagar-delhi` | `/treatments/rhinoplasty` |
| `/rhinoplasty-surgery-in-delhi` | `/treatments/rhinoplasty` |
| `/dimple-creation-surgery-in-patel-nagar` | `/treatments/dimple-creation` |
| `/dimple-creation-surgery-in-delhi-india` | `/treatments/dimple-creation` |
| `/mole-removal-surgery-in-patel-nagar-delhi` | `/treatments/mole-removal` |
| `/mole-removal-surgery-in-delhi` | `/treatments/mole-removal` |
| `/face-lift-surgery-in-patel-nagar-delhi` | `/treatments/facelift` |
| `/face-lift-surgery-in-delhi-india` | `/treatments/facelift` |
| `/cleft-lip-and-palate-surgery-in-pate-nagar-delhi` | `/treatments/cleft-lip-and-palate-surgery` |
| `/cleft-lip-and-palate-surgery-in-delhi` | `/treatments/cleft-lip-and-palate-surgery` |
| `/liposuction-surgery-in-patel-nagardelhi` | `/treatments/liposuction` |
| `/liposuction-surgery-in-delhi-ncr` | `/treatments/liposuction` |
| `/mommy-makeover-surgery-in-patel-nagar` | `/treatments/mommy-makeover` |
| `/mommy-makeover-surgery-in-delhi` | `/treatments/mommy-makeover` |
| `/scar-reduction-treatment-in-patel-nagar-delhi` | `/treatments/scar-reduction` |
| `/scar-reduction-treatment-in-delhi` | `/treatments/scar-reduction` |
| `/blepharoplasty-surgery-in-patel-nagar` | `/treatments/blepharoplasty` |
| `/blepharoplasty-surgery-in-delhi` | `/treatments/blepharoplasty` |
| `/midface-thread-lift-in-delhi-the-ultimate-non-surgical-cheek-lift-for-natural-rejuvenation` | `/articles/midface-thread-lift-in-delhi-the-ultimate-non-surgical-cheek-lift-for-natural-rejuvenation` |
| `/female-hair-transplants-in-delhi-why-its-more-complex-than-mens-surgery` | `/articles/female-hair-transplants-in-delhi-why-its-more-complex-than-mens-surgery` |
| `/the-puffy-nipple-surgery-how-we-fix-it-without-major-scarring` | `/articles/the-puffy-nipple-surgery-how-we-fix-it-without-major-scarring` |
| `/facial-liposculpture-sculpting-your-best-profile` | `/articles/facial-liposculpture-sculpting-your-best-profile` |
| `/facial-liposculpture-sculpting` | `/articles/facial-liposculpture-sculpting-your-best-profile` |
| `/facial-liposculpture-sculpting-your-best-profile-naturally` | `/articles/facial-liposculpture-sculpting-your-best-profile` |
| `/about-us` | `/about` |
| `/contact-us` | `/contact` |
| `/blogs` | `/articles` |
| `/result-gallery` | `/treatments` |
| `/category/blog` | `/articles` |
| `/author/doctor-shashwatsoft-com` | `/about` |
| `/elementskit-content/:path*` | `/` |
