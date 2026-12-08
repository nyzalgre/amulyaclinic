import { CalendarClock, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getClinic, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { telHref, whatsappHref } from "@/lib/links";
import { PageHero } from "@/components/site/PageHero";
import { AppointmentForm } from "@/components/forms/EnquiryForms";

export async function generateMetadata() {
  return pageMetadata({
    path: "/book-appointment",
    title: "Request a Consultation",
    description: "Send an appointment enquiry to Amulya Clinic, East Patel Nagar, New Delhi. The clinic will contact you to arrange a consultation with Dr. Charanjeev Sobti.",
  });
}

export default async function BookPage({ searchParams }: { searchParams: Promise<{ treatment?: string }> }) {
  const [{ treatment }, treatments, clinic] = await Promise.all([searchParams, getTreatments(), getClinic()]);
  const valid = treatments.some((t) => t.slug === treatment) ? treatment : undefined;
  return (
    <>
      <PageHero
        eyebrow="Appointments"
        title="Request a consultation"
        italic={["consultation"]}
        intro="Tell us how to reach you and what you'd like to discuss. The clinic will contact you to arrange a consultation time."
        crumbs={[{ name: "Request a consultation", href: "/book-appointment" }]}
        siteUrl={siteUrl}
      />
      <section className="py-16 lg:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <AppointmentForm treatments={treatments.map(({ slug, title }) => ({ slug, title }))} defaultTreatment={valid} sourcePage="/book-appointment" />
          </div>
          <aside className="space-y-8 lg:col-span-4 lg:col-start-9">
            <div className="border-l-2 border-bronze-500 bg-bronze-100/50 p-6">
              <p className="flex items-center gap-2 font-semibold text-forest-950"><CalendarClock className="size-5 text-bronze-700" aria-hidden />An enquiry is not a confirmed appointment</p>
              <p className="mt-3 text-[0.93rem] leading-relaxed text-ink-soft">Your appointment is confirmed only when the clinic agrees a date and time with you directly by phone or message.</p>
            </div>
            <div>
              <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase">What happens next</p>
              <ol className="mt-4 space-y-4 text-[0.95rem] text-ink-soft">
                {["The clinic reviews your enquiry.", "You receive a call or message to arrange a consultation time.", "You meet Dr. Sobti in person to discuss your concerns."].map((s, i) => (
                  <li key={s} className="flex gap-4"><span className="font-serif text-xl text-bronze-700 italic">{i + 1}.</span><span>{s}</span></li>
                ))}
              </ol>
            </div>
            <div className="flex gap-3 border border-line p-5 text-[0.9rem] text-ink-soft">
              <ShieldCheck className="size-5 shrink-0 text-forest-700" aria-hidden />
              <p>We only ask for what&apos;s needed to contact you. Please don&apos;t send medical records or photographs online.</p>
            </div>
            <div className="space-y-3 text-[0.95rem]">
              <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase">Prefer to talk?</p>
              <a href={telHref(clinic)} className="flex items-center gap-3 font-semibold text-forest-900"><Phone className="size-4" aria-hidden />{clinic.phoneDisplay}</a>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 font-semibold text-forest-900"><MessageCircle className="size-4" aria-hidden />WhatsApp the clinic</a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
