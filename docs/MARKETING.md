# Marketing and traffic: what is built in, and how to use it

Everything here stays inside the NMC *Guidelines on Ethical Advertising and Public Communication* (6 October 2026) and the clinic's own rule of thumb: **inform, don't sell.** No discounts, countdowns, "best surgeon" claims, guaranteed results, testimonials or before-and-after photographs anywhere: on the site, in ads or in social posts that link to it.

## 1. Built into the website

| Feature | Where | Why it brings traffic or enquiries |
|---|---|---|
| Search-friendly page titles and descriptions | Every page; editable in Admin → SEO | Each treatment targets "[treatment] in Patel Nagar, New Delhi". The home page targets "plastic surgery clinic in Patel Nagar". |
| Structured data | `MedicalClinic`, `Physician`, `MedicalWebPage` + `MedicalProcedure` on treatments, `FAQPage` on FAQs and approved treatment FAQs, `Article` on guides, `BreadcrumbList` everywhere | Eligible for richer Google results (FAQ answers, breadcrumbs, the clinic knowledge panel). Only verified facts are included: no ratings, prices or hours until confirmed. |
| Branded share images | `/og?title=…&img=…`, generated automatically for every page | Every link shared on WhatsApp, Instagram DMs, Facebook or LinkedIn shows a clean card with the clinic name, the page title and a picture, instead of a blank preview. |
| Patient guides | `/guides` | Evergreen, high-intent searches ("how to check a plastic surgeon's qualifications", "questions to ask before cosmetic surgery", consultation checklist). Shareable and printable, so they also work as handouts. |
| Area explorer (3D face) | Home page | Gives people a reason to stay and click through to treatment pages. Longer visits and more pages per visit help rankings. |
| WhatsApp share and copy-link buttons | Treatments, guides, articles | Most health information in India is passed around on WhatsApp; this makes that one tap. |
| `llms.txt` | `/llms.txt` | A plain summary for AI assistants (ChatGPT, Perplexity, Gemini), which increasingly answer "plastic surgeon near Patel Nagar" questions. |
| Image sitemap | `/sitemap.xml` | Treatment and guide pages are listed with their images for Google Images. |
| Enquiry source tracking | Admin → Overview → *Where enquiries come from*; each enquiry's *Source*; CSV export | Shows which channel actually produces enquiries (organic search, Google Business Profile, Instagram, WhatsApp, ads, AI assistants, print QR). Stores only campaign labels, the referring site and the landing page; nothing the visitor types. |
| Campaign links and QR codes | Admin → Campaign links | Builds a tracked link for any page and a print-ready QR code, with presets for Google Business Profile, Instagram bio and stories, WhatsApp, YouTube, Google Ads, Meta ads, print and email. |
| Conversion events | `call_click`, `whatsapp_click`, `directions_click`, `booking_cta_click`, `enquiry_submitted`, `contact_submitted` | Sent to the analytics tool you enable (below), so campaigns can be judged on calls and enquiries, not just visits. |
| Fast pages | ISR caching, WebP images, a 3D scene that loads only when scrolled to and renders only on demand | Speed is a ranking factor and keeps mobile visitors from leaving. |

## 2. Turning on analytics (optional)

Set **one** of these in the hosting environment and redeploy:

- `NEXT_PUBLIC_PLAUSIBLE_DOMAIN=amulyaclinics.in`: Plausible (paid, privacy-first, cookieless). No consent banner is needed. Recommended.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`: Google Analytics 4. The site shows a short consent banner and loads GA only after the visitor agrees, with advertising features, Google signals and ad personalisation switched off. Visitors can change their choice via *Cookie settings* in the footer.

The Content Security Policy opens only the hosts of the tool you configure. Update the privacy policy to name the tool before launch (it is in the launch checklist).

**Why there is no Meta (Facebook) Pixel.** A pixel on treatment pages tells an ad platform which medical procedure a person was reading about. That is sensitive under the DPDP Act and sits badly with the NMC guidelines. If the clinic runs Meta ads, send traffic to a tracked link from Admin → Campaign links and measure results on the dashboard instead.

## 3. The first 30 days after launch

1. **Google Search Console.** Verify the domain, submit `https://amulyaclinics.in/sitemap.xml`, and check *Pages* after a week. The 49 old WordPress addresses already redirect permanently, so existing rankings carry over.
2. **Google Business Profile.** This is the biggest single source of local enquiries for a clinic.
   - Name, address and phone exactly as on the website (28/27, Block 28, East Patel Nagar, New Delhi 110008; +91 98101 64630).
   - Primary category *Plastic surgeon*; secondary *Plastic surgery clinic*, *Cosmetic surgeon* if accurate.
   - Website button: a tracked link from Admin → Campaign links (Google Business Profile preset).
   - Add the real clinic and doctor photographs, never the AI illustrations.
   - Reply to every review politely and without discussing anyone's treatment. Do not offer anything in exchange for reviews, and do not copy reviews onto the website.
3. **Consistent listings.** Practo, Justdial, Sulekha, Lybrate and the IMA directory with the identical name, address and phone. Inconsistent details hurt local ranking.
4. **Instagram and Facebook.** Put the Instagram-bio tracked link in the profile. Link each post to the relevant treatment page or guide with its own campaign name.
5. **WhatsApp Business.** Set the greeting and away messages, add the catalogue as *information* (treatment names linking to their pages; no prices), and use tracked links in broadcasts.
6. **Print.** Put the consultation-checklist QR code (Admin → Campaign links → *Print* → page *Guide: Preparing for your first consultation*) on reception cards and leaflets.

## 4. Content that is allowed and works

Helpful, educational content performs best and is what the NMC guidelines encourage. Ideas for Reels, Shorts and posts, each linking to its page with a tracked link:

- **"Dr. Sobti explains…" (60 seconds):** what rhinoplasty can and cannot change; the difference between gynecomastia and chest fat; how long liposuction recovery really takes; what happens at a first consultation.
- **"Questions to ask" series:** one question from the guide per post.
- **Myth versus fact:** "scarless surgery", "permanent results", "lunch-break procedures". Answer honestly.
- **Behind the work, without patients:** the consultation desk, instrument preparation, the surgeon's marking pen on a practice model.
- **Reconstructive work:** explain cleft lip and palate care or AV fistula creation for dialysis patients. Never identify patients.

Avoid: before-and-after photos, patient testimonials or "patient stories", price offers or EMI promotions, "best/No. 1/most trusted", trending-audio skits that trivialise surgery, AI-generated people presented as patients or staff.

## 5. Reading the dashboard

Admin → Overview shows the last 90 days:

- **Enquiries by treatment:** what people are asking about. Write guides and posts for the top three.
- **Where enquiries come from:** channels are worked out from campaign links and the referring site: *Organic search, Google Business Profile, Social, Paid search, Paid social, Email, AI assistant, Referral, Direct*. A large *Direct* share usually means links are being shared without tracking; use Campaign links.

Export the CSV from Appointment enquiries for monthly reporting. It includes Channel, Campaign and the page the form was sent from.
