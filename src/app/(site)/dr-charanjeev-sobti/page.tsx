import Image from "next/image";
import Link from "next/link";
import { getClinic, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { physicianJsonLd } from "@/lib/structured-data";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { ParallaxImage, Reveal, RevealWords } from "@/components/site/motion";

export const revalidate = 3600;

export async function generateMetadata() {
  const d = await getDoctor();
  return pageMetadata({
    path: "/dr-charanjeev-sobti",
    title: `${d.fullName} — ${d.displayTitle}`,
    description: d.shortBio.slice(0, 160),
    image: d.portraitUrl,
  });
}

export default async function DoctorPage() {
  const [d, clinic, treatments] = await Promise.all([getDoctor(), getClinic(), getTreatments()]);
  const creds = [
    { title: "Qualifications", items: d.qualifications.map((q) => ({ label: q.label, detail: q.detail })) },
    { title: "Professional memberships", items: d.memberships.map((q) => ({ label: q.label, detail: q.detail })) },
    { title: "Affiliations", items: d.affiliations.map((q) => ({ label: q.label, detail: q.detail })) },
  ].filter((g) => g.items.length);

  return (
    <>
      <JsonLd data={physicianJsonLd(d, siteUrl)} />
      <section className="grain relative overflow-hidden bg-ivory pt-[76px]">
        <div className="container-x grid items-end gap-12 pt-12 lg:grid-cols-12 lg:pt-16">
          <div className="pb-12 lg:col-span-7 lg:pb-24">
            <Breadcrumbs siteUrl={siteUrl} items={[{ name: d.fullName, href: "/dr-charanjeev-sobti" }]} />
            <p className="eyebrow mt-10">{d.displayTitle}</p>
            <h1 className="mt-5 text-display text-forest-950"><RevealWords text={d.fullName} italic={["Sobti"]} /></h1>
            <Reveal delay={0.4}><p className="mt-8 max-w-xl text-[1.12rem] leading-relaxed text-ink-soft">{d.shortBio}</p></Reveal>
            {d.experienceStatement && <Reveal delay={0.5}><p className="mt-4 font-serif text-2xl text-bronze-700 italic">{d.experienceStatement}</p></Reveal>}
            <Reveal delay={0.6} className="mt-10 flex flex-wrap gap-4">
              <Link href="/book-appointment" className="btn btn-primary">Request a consultation</Link>
              <a href={`tel:${clinic.phoneE164}`} className="btn btn-ghost">Call {clinic.phoneDisplay}</a>
            </Reveal>
          </div>
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto aspect-[5/6] max-w-md">
              <div className="arch absolute inset-0 translate-x-4 -translate-y-4 border border-bronze-500/60" aria-hidden />
              <div className="arch absolute inset-0 overflow-hidden bg-forest-900">
                <Image src={d.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-hires.jpg"} alt={d.portraitAlt ?? d.fullName} fill priority sizes="(min-width:1024px) 420px, 90vw" className="object-cover object-top" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow">Profile</p>
            <div className="prose-clinic mt-6 text-[1.1rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.longBioMd) }} />
          </Reveal>
          <div className="lg:col-span-5 lg:col-start-8">
            {creds.length > 0 ? (
              <div className="space-y-10">
                {creds.map((g) => (
                  <div key={g.title}>
                    <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase">{g.title}</p>
                    <ul className="mt-4 divide-y divide-line border-y border-line">
                      {g.items.map((i) => (
                        <li key={i.label} className="py-4">
                          <p className="font-serif text-[1.35rem] text-forest-950">{i.label}</p>
                          {i.detail && <p className="text-[0.9rem] text-muted">{i.detail}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {d.registrationNumber && (
                  <p className="text-[0.9rem] text-ink-soft">Registration: {d.registrationNumber}{d.registrationCouncil ? `, ${d.registrationCouncil}` : ""}</p>
                )}
              </div>
            ) : (
              <ParallaxImage src="/images/doctor/dr-sobti-consultation.webp" alt="Dr. Charanjeev Sobti at his consultation desk" sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[4/3]" strength={30} />
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ivory py-20">
        <div className="container-x">
          <p className="eyebrow">Treatments Dr. Sobti offers at the clinic</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {treatments.map((t) => (
              <li key={t.slug}>
                <Link href={`/treatments/${t.slug}`} className="inline-block rounded-full border border-forest-900/20 px-4 py-2 text-[0.9rem] text-ink-soft transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-ivory">{t.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
