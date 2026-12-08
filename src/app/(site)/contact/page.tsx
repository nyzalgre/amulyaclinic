import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getClinic } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { directionsHref, fullAddress, mapEmbedSrc, telHref, whatsappHref } from "@/lib/links";
import { PageHero } from "@/components/site/PageHero";
import { MapFacade } from "@/components/site/MapFacade";
import { ContactForm } from "@/components/forms/EnquiryForms";
import { Reveal } from "@/components/site/motion";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/contact",
    title: "Contact & Directions",
    description: "Contact Amulya Clinic, 28/27, Block 28, East Patel Nagar, New Delhi 110008. Call or WhatsApp +91 98101 64630 or email the clinic.",
  });
}

export default async function ContactPage() {
  const clinic = await getClinic();
  const methods = [
    { icon: Phone, label: "Call", value: clinic.phoneDisplay, href: telHref(clinic) },
    { icon: MessageCircle, label: "WhatsApp", value: "Send a message", href: whatsappHref(clinic), external: true },
    { icon: Mail, label: "Email", value: clinic.email, href: `mailto:${clinic.email}` },
    { icon: MapPin, label: "Directions", value: "Open in Google Maps", href: directionsHref(clinic), external: true },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Get in touch with the clinic" italic={["clinic"]} intro="Call, WhatsApp, email or send a message below. For appointment requests, use the consultation form." crumbs={[{ name: "Contact", href: "/contact" }]} siteUrl={siteUrl} />
      <section className="py-16 lg:py-24">
        <div className="container-x">
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {methods.map(({ icon: Icon, label, value, href, external }, i) => (
              <Reveal as="li" key={label} delay={i * 0.06} className="bg-paper">
                <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex h-full flex-col gap-6 p-7 transition-colors hover:bg-forest-950 hover:text-ivory">
                  <Icon className="size-5 text-bronze-700 group-hover:text-bronze-300" aria-hidden />
                  <span>
                    <span className="block text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase group-hover:text-ivory/60">{label}</span>
                    <span className="mt-2 block font-serif text-[1.45rem] leading-tight break-all">{value}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>

          <div className="mt-20 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-title text-forest-950">Send a message</h2>
              <p className="mt-3 text-ink-soft">General questions about the clinic. Please don&apos;t include medical details.</p>
              <div className="mt-10"><ContactForm sourcePage="/contact" /></div>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <MapFacade src={mapEmbedSrc(clinic)} label={fullAddress(clinic)} directions={directionsHref(clinic)} />
              <dl className="mt-8 space-y-5">
                <div>
                  <dt className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase">Address</dt>
                  <dd className="mt-1.5"><address className="not-italic">{fullAddress(clinic)}</address></dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase"><Clock className="size-3.5" aria-hidden />Timings</dt>
                  <dd className="mt-1.5">
                    {clinic.openingHours?.length
                      ? <ul>{clinic.openingHours.map((h) => <li key={h.days}>{h.days}: {h.hours}</li>)}</ul>
                      : "Please call the clinic to confirm current consultation timings."}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
