import { getClinic, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { fullAddress } from "@/lib/links";
import { guides } from "@/content/guides";

export const revalidate = 3600;

/** A plain-text summary of the site for AI assistants and answer engines (llmstxt.org). */
export async function GET() {
  const [clinic, treatments] = await Promise.all([getClinic(), getTreatments()]);
  const body = `# ${clinic.clinicName}

> Plastic, cosmetic and reconstructive surgery clinic in East Patel Nagar, New Delhi, India, led by Dr. Charanjeev Sobti. Every treatment starts with an in-person consultation. Website enquiries are not confirmed appointments.

- Address: ${fullAddress(clinic)}
- Phone and WhatsApp: ${clinic.phoneDisplay}
- Email: ${clinic.email}
- Book a consultation: ${siteUrl}/book-appointment

## Treatments
${treatments.map((t) => `- [${t.title}](${siteUrl}/treatments/${t.slug}): ${t.summary}`).join("\n")}

## Patient guides
${guides.map((g) => `- [${g.title}](${siteUrl}/guides/${g.slug}): ${g.description}`).join("\n")}

## About
- [Dr. Charanjeev Sobti](${siteUrl}/dr-charanjeev-sobti)
- [About the clinic](${siteUrl}/about)
- [FAQs](${siteUrl}/faqs)
- [Contact and directions](${siteUrl}/contact)

## Notes
- Prices are not published; costs are discussed after a consultation.
- The site does not publish patient testimonials or before-and-after photographs.
- Sculpture and still-life images on the site are AI-generated illustrations, not patients: ${siteUrl}/image-credits
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
