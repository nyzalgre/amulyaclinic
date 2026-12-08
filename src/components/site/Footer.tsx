import Link from "next/link";
import { getCategories, getClinic, getTreatments } from "@/lib/data/public";
import { directionsHref, fullAddress, telHref, whatsappHref } from "@/lib/links";
import { artCredits } from "@/content/art";
import { Logo } from "./Logo";
import { ConsentSettingsLink } from "@/components/marketing/Analytics";

export async function Footer() {
  const [clinic, treatments, categories] = await Promise.all([getClinic(), getTreatments(), getCategories()]);
  const heading = "text-[0.9375rem] font-semibold text-lagoon-soft";
  const link = "inline-flex min-h-9 items-center text-porcelain/75 transition-colors hover:text-porcelain";
  return (
    <footer className="relative overflow-hidden bg-ink text-porcelain/80">
      <div className="wrap pt-20 pb-32 lg:pb-14">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo tone="light" className="h-14 w-auto sm:h-16" />
            <p className="mt-7 max-w-sm text-[1rem] leading-relaxed text-porcelain/70">
              Plastic, cosmetic and reconstructive surgery with Dr. Charanjeev Sobti in East Patel Nagar, New Delhi.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link prefetch={false} href="/book-appointment" className="btn btn-light whitespace-nowrap">Book a consultation</Link>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-outline-light">Message on WhatsApp</a>
            </div>
          </div>

          <nav aria-label="Treatment areas" className="lg:col-span-2">
            <p className={heading}>Treatments</p>
            <ul className="mt-4">
              {categories.map((c) => (
                <li key={c.slug}><Link prefetch={false} className={link} href={`/treatments?category=${c.slug}`}>{c.name}</Link></li>
              ))}
              <li><Link prefetch={false} className={`${link} font-semibold text-porcelain`} href="/treatments">All {treatments.length} treatments</Link></li>
            </ul>
          </nav>

          <nav aria-label="Clinic" className="lg:col-span-2">
            <p className={heading}>Clinic</p>
            <ul className="mt-4">
              {[
                ["/dr-charanjeev-sobti", "Dr. Charanjeev Sobti"],
                ["/about", "About the clinic"],
                ["/guides", "Patient guides"],
                ["/faqs", "FAQs"],
                ["/contact", "Contact and directions"],
                ["/book-appointment", "Book a consultation"],
              ].map(([href, label]) => (
                <li key={href}><Link prefetch={false} className={link} href={href}>{label}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className={heading}>Visit</p>
            <address className="mt-4 text-[1rem] leading-relaxed not-italic text-porcelain/80">{fullAddress(clinic)}</address>
            <a href={directionsHref(clinic)} target="_blank" rel="noopener noreferrer" className={`${link} mt-1 text-lagoon-soft`}>Get directions</a>
            <p className="mt-4"><a href={telHref(clinic)} className={link}>{clinic.phoneDisplay}</a></p>
            <p className="break-all"><a href={`mailto:${clinic.email}`} className={link}>{clinic.email}</a></p>
            {clinic.socialLinks.length > 0 && (
              <ul className="mt-4 flex gap-5">
                {clinic.socialLinks.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a></li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-16 border-t border-porcelain/10 pt-8 text-[0.875rem] leading-relaxed text-porcelain/55">
          <p className="max-w-4xl">
            Information on this website is general and is not medical advice. Suitability for any treatment is assessed only during an in-person consultation, and results vary between individuals. Submitting a form sends an enquiry; it does not confirm an appointment.
          </p>
          <p className="mt-3 max-w-4xl">
            {artCredits.line} Photographs of Dr. Sobti are real. <Link prefetch={false} href="/image-credits" className="underline underline-offset-4 hover:text-porcelain">Image credits</Link>
          </p>
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row">
            <p>© {new Date().getFullYear()} {clinic.clinicName}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              <li><Link prefetch={false} href="/privacy-policy" className="inline-flex min-h-9 items-center hover:text-porcelain">Privacy policy</Link></li>
              <li><Link prefetch={false} href="/terms-and-conditions" className="inline-flex min-h-9 items-center hover:text-porcelain">Terms and conditions</Link></li>
              <li><Link prefetch={false} href="/medical-disclaimer" className="inline-flex min-h-9 items-center hover:text-porcelain">Medical disclaimer</Link></li>
              <li><ConsentSettingsLink className="inline-flex min-h-9 items-center hover:text-porcelain" /></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
