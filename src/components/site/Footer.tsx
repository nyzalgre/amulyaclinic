import Link from "next/link";
import { getCategories, getClinic, getTreatments } from "@/lib/data/public";
import { directionsHref, fullAddress, telHref, whatsappHref } from "@/lib/links";

export async function Footer() {
  const [clinic, treatments, categories] = await Promise.all([getClinic(), getTreatments(), getCategories()]);
  const featured = treatments.slice(0, 8);
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-ivory/80">
      <div className="container-x pt-20 pb-28 lg:pb-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-serif text-[clamp(3rem,7vw,5.5rem)] leading-[0.9] text-ivory">
              Amulya <span className="italic text-bronze-300">Clinic</span>
            </p>
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-ivory/65">{clinic.tagline}.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book-appointment" className="btn btn-bronze">Request a consultation</Link>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">WhatsApp</a>
            </div>
          </div>

          <nav aria-label="Treatments" className="lg:col-span-3">
            <p className="text-[0.72rem] font-semibold tracking-[0.2em] text-bronze-300 uppercase">Treatments</p>
            <ul className="mt-5 space-y-2.5 text-[0.93rem]">
              {featured.map((t) => (
                <li key={t.slug}><Link className="hover:text-ivory" href={`/treatments/${t.slug}`}>{t.title}</Link></li>
              ))}
              <li><Link className="font-semibold text-ivory hover:text-bronze-300" href="/treatments">All {treatments.length} treatments →</Link></li>
            </ul>
          </nav>

          <nav aria-label="Clinic" className="lg:col-span-2">
            <p className="text-[0.72rem] font-semibold tracking-[0.2em] text-bronze-300 uppercase">Clinic</p>
            <ul className="mt-5 space-y-2.5 text-[0.93rem]">
              {[["/about", "About the clinic"], ["/dr-charanjeev-sobti", "Dr. Charanjeev Sobti"], ["/articles", "Articles"], ["/faqs", "FAQs"], ["/contact", "Contact"], ["/book-appointment", "Book a consultation"]].map(([href, label]) => (
                <li key={href}><Link className="hover:text-ivory" href={href}>{label}</Link></li>
              ))}
            </ul>
            <p className="mt-8 text-[0.72rem] font-semibold tracking-[0.2em] text-bronze-300 uppercase">Categories</p>
            <ul className="mt-4 space-y-2 text-[0.88rem]">
              {categories.map((c) => (
                <li key={c.slug}><Link className="hover:text-ivory" href={`/treatments?category=${c.slug}`}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className="text-[0.72rem] font-semibold tracking-[0.2em] text-bronze-300 uppercase">Visit</p>
            <address className="mt-5 text-[0.93rem] leading-relaxed not-italic">{fullAddress(clinic)}</address>
            <a href={directionsHref(clinic)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[0.88rem] text-bronze-300 hover:text-ivory">Get directions →</a>
            <p className="mt-6 text-[0.93rem]"><a href={telHref(clinic)} className="hover:text-ivory">{clinic.phoneDisplay}</a></p>
            <p className="mt-1 text-[0.93rem] break-all"><a href={`mailto:${clinic.email}`} className="hover:text-ivory">{clinic.email}</a></p>
            {clinic.socialLinks.length > 0 && (
              <ul className="mt-6 flex gap-4 text-[0.85rem]">
                {clinic.socialLinks.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-ivory">{s.label}</a></li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-16 border-t border-ivory/10 pt-8 text-[0.8rem] leading-relaxed text-ivory/50">
          <p className="max-w-4xl">
            Information on this website is general and is not medical advice. Suitability for any treatment is assessed only during an in-person consultation; results vary between individuals. Submitting a form sends an enquiry and does not confirm an appointment.
          </p>
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row">
            <p>© {new Date().getFullYear()} {clinic.clinicName}. All rights reserved.</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li><Link href="/privacy-policy" className="hover:text-ivory">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-ivory">Terms & Conditions</Link></li>
              <li><Link href="/medical-disclaimer" className="hover:text-ivory">Medical Disclaimer</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
