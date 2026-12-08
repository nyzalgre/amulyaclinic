import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { getCategories, getClinic, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { telHref } from "@/lib/links";
import { physicianJsonLd } from "@/lib/structured-data";
import { guides } from "@/content/guides";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { EnterWords } from "@/components/site/enter";
import { MarkingLine } from "@/components/site/MarkingLine";

export const revalidate = 3600;

export async function generateMetadata() {
  const d = await getDoctor();
  return pageMetadata({
    path: "/dr-charanjeev-sobti",
    title: `${d.fullName}, Amulya Clinic, East Patel Nagar, New Delhi`,
    description: d.shortBio.slice(0, 160),
    og: { img: "doctor", kicker: d.displayTitle, title: d.fullName },
  });
}

const style = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default async function DoctorPage() {
  const [d, clinic, treatments, categories] = await Promise.all([getDoctor(), getClinic(), getTreatments(), getCategories()]);
  const creds = [
    { title: "Qualifications", items: d.qualifications },
    { title: "Professional memberships", items: d.memberships },
    { title: "Hospital affiliations", items: d.affiliations },
  ].filter((g) => g.items.length);

  return (
    <>
      <JsonLd data={physicianJsonLd(d, siteUrl)} />

      <section className="relative overflow-hidden pt-[76px]">
        <div className="wrap grid min-h-[calc(100svh-76px)] items-center gap-10 pb-12 pt-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Breadcrumbs siteUrl={siteUrl} items={[{ name: d.fullName, href: "/dr-charanjeev-sobti" }]} />
            <p className="kicker enter-fade mt-10" style={style({ "--d": "0.05s" })}>{d.displayTitle}</p>
            <h1 className="mt-4 text-display"><EnterWords text={d.fullName} /></h1>
            <p className="enter-fade mt-7 max-w-xl text-lead text-body" style={style({ "--d": "0.55s" })}>{d.shortBio}</p>
            {d.experienceStatement && (
              <p className="enter-fade mt-4 max-w-xl text-lead text-ink" style={style({ "--d": "0.65s" })}>{d.experienceStatement}</p>
            )}
            <div className="enter-fade mt-9 flex flex-wrap gap-3" style={style({ "--d": "0.75s" })}>
              <Link href="/book-appointment" className="btn btn-primary">Book a consultation <ArrowRight className="size-4" aria-hidden /></Link>
              <a href={telHref(clinic)} className="btn btn-secondary"><Phone className="size-4 text-lagoon-deep" aria-hidden /> Call {clinic.phoneDisplay}</a>
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[500px] lg:mr-0">
              <div className="frame enter-wipe aspect-[4/5] max-h-[76svh] w-full">
                <Image src={d.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-mist.webp"} alt={d.portraitAlt ?? d.fullName} fill priority sizes="(min-width:1024px) 36vw, 92vw" className="object-cover object-[50%_18%]" />
              </div>
              <MarkingLine d="M18 630 C -4 450, 20 260, 105 160 S 300 22, 505 52" viewBox="0 0 520 650" className="pointer-events-none absolute inset-0 size-full" delay={0.9} />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 lg:py-24" aria-labelledby="profile-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h2 id="profile-title" className="text-headline">Profile</h2>
            <div className="prose-clinic mt-8 text-[1.125rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.longBioMd) }} />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            {creds.length > 0 ? (
              <div className="space-y-10">
                {creds.map((g) => (
                  <div key={g.title}>
                    <h3 className="font-sans text-[1rem] font-semibold text-ink">{g.title}</h3>
                    <ul className="mt-3 divide-y divide-line border-y border-line">
                      {g.items.map((i) => (
                        <li key={i.label} className="py-4">
                          <p className="font-display text-[1.375rem] text-ink">{i.label}</p>
                          {i.detail && <p className="text-[0.9375rem] text-muted">{i.detail}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {d.registrationNumber && (
                  <p className="text-[0.9375rem] text-body">
                    Medical registration: {d.registrationNumber}{d.registrationCouncil ? `, ${d.registrationCouncil}` : ""}.{" "}
                    <Link href={`/guides/${guides[0].slug}`} className="link-draw">How to check a registration</Link>
                  </p>
                )}
              </div>
            ) : (
              <div className="frame aspect-[4/3]">
                <Image src="/images/doctor/dr-sobti-consultation.webp" alt="Dr. Charanjeev Sobti at his consultation desk" fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24" aria-labelledby="offers-title">
        <div className="wrap">
          <h2 id="offers-title" className="max-w-3xl text-headline">Treatments Dr. Sobti offers at Amulya Clinic</h2>
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const list = treatments.filter((t) => t.categorySlug === c.slug);
              if (!list.length) return null;
              return (
                <div key={c.slug}>
                  <h3 className="text-title">{c.name}</h3>
                  <ul className="mt-3 border-t border-line">
                    {list.map((t) => (
                      <li key={t.slug} className="border-b border-line">
                        <Link href={`/treatments/${t.slug}`} className="flex min-h-12 items-center justify-between gap-3 text-[1rem] text-body transition-colors hover:text-lagoon-deep">
                          {t.title} <ArrowRight className="size-4 text-lagoon-deep" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
