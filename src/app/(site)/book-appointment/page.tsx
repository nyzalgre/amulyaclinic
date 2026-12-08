import { CalendarClock, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getClinic, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { telHref, whatsappHref } from "@/lib/links";
import { Breadcrumbs } from "@/components/site/seo";
import { EnterWords } from "@/components/site/enter";
import { AppointmentForm } from "@/components/forms/EnquiryForms";

export async function generateMetadata() {
  return pageMetadata({
    path: "/book-appointment",
    title: "Book a Consultation with Dr. Charanjeev Sobti",
    description: "Send a consultation enquiry to Amulya Clinic, East Patel Nagar, New Delhi. The clinic will call you to arrange a time with Dr. Charanjeev Sobti.",
    og: { img: "doctor", kicker: "Book a consultation", title: "Talk to Dr. Sobti about a treatment" },
  });
}

export default async function BookPage({ searchParams }: { searchParams: Promise<{ treatment?: string }> }) {
  const [{ treatment }, treatments, clinic] = await Promise.all([searchParams, getTreatments(), getClinic()]);
  const valid = treatments.some((t) => t.slug === treatment) ? treatment : undefined;
  return (
    <section className="pt-[76px]">
      <div className="wrap grid gap-12 pb-20 pt-10 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-14">
        <div className="lg:col-span-5">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: "Book a consultation", href: "/book-appointment" }]} />
          <h1 className="mt-10 text-headline"><EnterWords text="Book a consultation" /></h1>
          <p className="enter-fade mt-6 max-w-md text-lead text-body" style={{ "--d": "0.4s" } as React.CSSProperties}>
            Tell the clinic how to reach you and what you would like to discuss. They will call you to arrange a time with Dr. Sobti.
          </p>
          <div className="mt-10 space-y-4">
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-lagoon-wash/60 p-5">
              <CalendarClock className="mt-0.5 size-5 shrink-0 text-lagoon-deep" aria-hidden />
              <div>
                <p className="font-semibold text-ink">An enquiry is not a confirmed appointment</p>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-body">Your appointment is confirmed only when the clinic agrees a date and time with you by phone or message.</p>
              </div>
            </div>
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-lagoon-deep" aria-hidden />
              <p className="text-[0.9375rem] leading-relaxed text-body">We only ask for what is needed to contact you. Please don&apos;t send medical records or photographs online.</p>
            </div>
          </div>
          <div className="mt-10">
            <p className="text-[0.9375rem] font-semibold text-ink">What happens next</p>
            <ol className="mt-4 space-y-3 text-[1rem] text-body">
              {["The clinic reads your enquiry.", "You get a call or message to arrange a consultation time.", "You meet Dr. Sobti in person to discuss your concerns."].map((s, i) => (
                <li key={s} className="flex gap-4"><span className="grid size-7 shrink-0 place-items-center rounded-full border border-ink/15 font-display text-[0.9375rem] text-ink">{i + 1}</span><span className="pt-0.5">{s}</span></li>
              ))}
            </ol>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={telHref(clinic)} className="btn btn-secondary"><Phone className="size-4 text-lagoon-deep" aria-hidden />{clinic.phoneDisplay}</a>
            <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary"><MessageCircle className="size-4 text-lagoon-deep" aria-hidden />WhatsApp</a>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="rounded-[var(--radius-card)] bg-white p-6 sm:p-10">
            <AppointmentForm treatments={treatments.map(({ slug, title }) => ({ slug, title }))} defaultTreatment={valid} sourcePage="/book-appointment" />
          </div>
        </div>
      </div>
    </section>
  );
}
