import Image from "next/image";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getClinic } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { directionsHref, fullAddress, mapEmbedSrc, telHref, whatsappHref } from "@/lib/links";
import { PageHero } from "@/components/site/PageHero";
import { MapFacade } from "@/components/site/MapFacade";
import { ContactForm } from "@/components/forms/EnquiryForms";
import { art } from "@/content/art";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/contact",
    title: "Contact and Directions: Amulya Clinic, East Patel Nagar",
    description: "Amulya Clinic, 28/27, Block 28, East Patel Nagar, New Delhi 110008. Call or WhatsApp +91 98101 64630, email the clinic or get directions.",
    og: { img: "hand", kicker: "Contact", title: "Amulya Clinic, East Patel Nagar, New Delhi" },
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
      <PageHero
        title="Contact the clinic"
        intro="Call, WhatsApp or email, or send a message below. To ask for a consultation, use the booking form."
        crumbs={[{ name: "Contact", href: "/contact" }]}
        siteUrl={siteUrl}
      >
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {methods.map(({ icon: Icon, label, value, href, external }) => (
            <li key={label}>
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="lift group flex h-full flex-col gap-5 rounded-[var(--radius-card)] bg-white p-6">
                <Icon className="size-5 text-lagoon-deep" aria-hidden />
                <span>
                  <span className="block text-[0.9375rem] text-muted">{label}</span>
                  <span className="mt-1 block font-display text-[1.375rem] leading-tight break-all text-ink transition-colors group-hover:text-lagoon-deep">{value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </PageHero>
      <section className="border-t border-line py-16 lg:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h2 className="text-headline">Send a message</h2>
            <p className="mt-4 text-lead text-body">General questions about the clinic. Please don&apos;t include medical details.</p>
            <div className="mt-10 rounded-[var(--radius-card)] bg-white p-6 sm:p-8"><ContactForm sourcePage="/contact" /></div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <MapFacade src={mapEmbedSrc(clinic)} label={fullAddress(clinic)} directions={directionsHref(clinic)} />
            <dl className="mt-8 divide-y divide-line border-y border-line">
              <div className="py-4">
                <dt className="text-[0.9375rem] text-muted">Address</dt>
                <dd className="mt-1"><address className="not-italic text-ink">{fullAddress(clinic)}</address></dd>
              </div>
              <div className="py-4">
                <dt className="text-[0.9375rem] text-muted">Consultation times</dt>
                <dd className="mt-1 text-ink">
                  {clinic.openingHours?.length
                    ? <ul>{clinic.openingHours.map((h) => <li key={h.days}>{h.days}: {h.hours}</li>)}</ul>
                    : "Please call the clinic to arrange a time."}
                </dd>
              </div>
            </dl>
            <div className="frame mt-8 hidden aspect-[16/9] lg:block">
              <Image src={art.hand.src} alt="" fill sizes="36vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
