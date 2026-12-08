import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getClinic, getDoctor, getTreatment, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { telHref, whatsappHref } from "@/lib/links";
import { treatmentArt } from "@/content/art";
import { guides } from "@/content/guides";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { EnterWords } from "@/components/site/enter";
import { ShareLinks } from "@/components/site/ShareLinks";
import { faqJsonLd, procedureJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getTreatments()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTreatment((await params).slug);
  if (!t) return { title: "Treatment not found" };
  const key = treatmentArt(t.slug, t.categorySlug).src.split("/").pop()!.replace(".webp", "").replace("-portrait", "");
  return pageMetadata({
    path: `/treatments/${t.slug}`,
    title: t.seoTitle || `${t.title} in Patel Nagar, New Delhi`,
    description: t.seoDescription || `${t.summary} Consultations with Dr. Charanjeev Sobti at Amulya Clinic, East Patel Nagar, New Delhi.`,
    absoluteTitle: Boolean(t.seoTitle),
    og: { img: key, kicker: `${t.categoryName ?? "Treatment"} at Amulya Clinic`, title: t.title },
  });
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line pt-10">
      <h2 className="text-[clamp(1.75rem,1.5rem+1vw,2.25rem)] leading-tight">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Md = ({ md }: { md: string | null }) => <div className="prose-clinic" dangerouslySetInnerHTML={{ __html: renderMarkdown(md) }} />;
const style = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default async function TreatmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, all, clinic, doctor] = await Promise.all([getTreatment(slug), getTreatments(), getClinic(), getDoctor()]);
  if (!t) notFound();
  const related = all.filter((x) => x.categorySlug === t.categorySlug && x.slug !== t.slug).slice(0, 3);
  const approved = t.clinicallyApproved;
  const pic = treatmentArt(t.slug, t.categorySlug);
  const shortName = t.title.length < 26 ? t.title : "this treatment";

  const sections = approved
    ? [
        { id: "overview", title: "Overview", body: t.intro },
        { id: "what-it-involves", title: "What the treatment involves", body: t.involves },
        { id: "suitability", title: "Who may be suitable for assessment", body: t.suitability },
        { id: "consultation", title: "Consultation and evaluation", body: t.consultation },
        { id: "procedure", title: "Procedure overview", body: t.procedureOverview },
      ].filter((s) => s.body)
    : [{ id: "consultation", title: "Consultation and evaluation", body: t.consultation }];
  const toc = [
    ...sections.map(({ id, title }) => ({ id, title })),
    ...(approved && (t.benefits || t.risks) ? [{ id: "benefits-risks", title: "Benefits and risks" }] : []),
    ...(approved && t.recovery ? [{ id: "recovery", title: "Recovery" }] : []),
    ...(approved && t.faqs.length ? [{ id: "faqs", title: "Questions" }] : []),
    { id: "doctor", title: "Your surgeon" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pt-[76px]">
        <div className="wrap grid min-h-[calc(100svh-76px)] items-center gap-10 pb-12 pt-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Breadcrumbs siteUrl={siteUrl} items={[{ name: "Treatments", href: "/treatments" }, { name: t.title, href: `/treatments/${t.slug}` }]} />
            <p className="kicker enter-fade mt-10" style={style({ "--d": "0.05s" })}>
              <Link href={`/treatments?category=${t.categorySlug}`} className="hover:underline">{t.categoryName}</Link> at Amulya Clinic, New Delhi
            </p>
            <h1 className="mt-4 text-display"><EnterWords text={t.title} /></h1>
            <p className="enter-fade mt-7 max-w-xl text-lead text-body" style={style({ "--d": "0.55s" })}>{t.summary}</p>
            <div className="enter-fade mt-9 flex flex-wrap gap-3" style={style({ "--d": "0.7s" })}>
              <Link href={`/book-appointment?treatment=${t.slug}`} className="btn btn-primary">
                Ask about {shortName} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <MessageCircle className="size-4 text-lagoon-deep" aria-hidden /> WhatsApp
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="frame enter-wipe aspect-[4/5] max-h-[74svh] w-full lg:ml-auto lg:max-w-[500px]">
              <Image src={pic.src} alt={pic.alt} fill priority sizes="(min-width: 1024px) 36vw, 92vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="wrap grid gap-12 border-t border-line py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="lg:sticky lg:top-28">
            <p className="text-[0.9375rem] font-semibold text-ink">On this page</p>
            <ul className="mt-4 border-l border-line">
              {toc.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px flex min-h-10 items-center border-l-2 border-transparent pl-4 text-[0.9375rem] text-body transition-colors hover:border-lagoon hover:text-ink">{s.title}</a>
                </li>
              ))}
            </ul>
            <div className="mt-10 hidden rounded-[var(--radius-card)] bg-white p-6 lg:block">
              <p className="font-display text-[1.375rem] leading-tight text-ink">Questions about {shortName}?</p>
              <a href={telHref(clinic)} className="mt-4 flex min-h-10 items-center gap-2 text-[0.9375rem] font-semibold text-ink hover:text-lagoon-deep"><Phone className="size-4 text-lagoon-deep" aria-hidden />{clinic.phoneDisplay}</a>
              <Link href={`/book-appointment?treatment=${t.slug}`} className="link-draw text-[0.9375rem]">Send an enquiry</Link>
            </div>
            <ShareLinks url={`${siteUrl}/treatments/${t.slug}`} title={`${t.title} at Amulya Clinic`} className="mt-8" />
          </nav>
        </aside>

        <article className="space-y-14 lg:col-span-8 lg:col-start-5">
          {!approved && (
            <div className="flex gap-4 rounded-[var(--radius-card)] bg-lagoon-wash/60 p-6">
              <ShieldCheck className="mt-1 size-5 shrink-0 text-lagoon-deep" aria-hidden />
              <div>
                <p className="font-semibold text-ink">Detailed clinical information</p>
                <p className="mt-2 leading-relaxed text-body">
                  Information about what {t.title.toLowerCase()} involves, its risks and recovery is being reviewed by Dr. Sobti before it is published here.
                  In the meantime, all of this is explained in person during your consultation, where your suitability is assessed individually.
                </p>
              </div>
            </div>
          )}

          {sections.map((s) => (
            <Section key={s.id} id={s.id} title={s.title}><Md md={s.body} /></Section>
          ))}

          {approved && (t.benefits || t.risks) && (
            <Section id="benefits-risks" title="Potential benefits and risks">
              <div className="grid gap-6 md:grid-cols-2">
                {t.benefits && (
                  <div className="rounded-[var(--radius-card)] bg-white p-6">
                    <h3 className="font-sans text-[1rem] font-bold text-ink">Potential benefits</h3>
                    <div className="mt-3"><Md md={t.benefits} /></div>
                  </div>
                )}
                {t.risks && (
                  <div className="rounded-[var(--radius-card)] bg-white p-6">
                    <h3 className="font-sans text-[1rem] font-bold text-ink">Risks to discuss</h3>
                    <div className="mt-3"><Md md={t.risks} /></div>
                  </div>
                )}
              </div>
              <p className="mt-5 text-[0.9375rem] text-muted">Individual results vary and no outcome can be guaranteed.</p>
            </Section>
          )}
          {approved && t.recovery && <Section id="recovery" title="Recovery"><Md md={t.recovery} /></Section>}
          {approved && t.faqs.length > 0 && (
            <Section id="faqs" title="Frequently asked questions">
              <div className="divide-y divide-line border-y border-line">
                {t.faqs.map((f) => (
                  <details key={f.q} className="group py-5">
                    <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.375rem] leading-snug text-ink">
                      {f.q}<span className="mt-1 text-xl text-lagoon-deep transition-transform group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="mt-3 max-w-[68ch] leading-relaxed text-body">{f.a}</p>
                  </details>
                ))}
              </div>
            </Section>
          )}

          <Section id="doctor" title="Your surgeon">
            <Link href="/dr-charanjeev-sobti" className="group lift grid items-center gap-6 rounded-[var(--radius-card)] bg-white p-5 sm:grid-cols-[8rem_1fr]">
              <div className="frame aspect-[4/5] w-32">
                <Image src={doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-mist.webp"} alt={doctor.portraitAlt ?? doctor.fullName} fill sizes="128px" className="object-cover object-top" />
              </div>
              <div>
                <p className="font-display text-[1.5rem] text-ink">{doctor.fullName}</p>
                <p className="text-[0.9375rem] text-muted">{doctor.displayTitle}</p>
                <p className="mt-3 leading-relaxed text-body">{doctor.shortBio}</p>
                <span className="link-draw mt-3 text-[0.9375rem]">Read his profile <ArrowUpRight className="size-4" aria-hidden /></span>
              </div>
            </Link>
          </Section>

          <div className="rounded-[var(--radius-card)] bg-ink p-8 text-porcelain sm:p-12">
            <p className="font-display text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight">Talk to Dr. Sobti about {shortName}</p>
            <p className="mt-3 max-w-lg text-porcelain/75">Send an enquiry and the clinic will call you to arrange a consultation. An enquiry is not a confirmed appointment.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/book-appointment?treatment=${t.slug}`} className="btn btn-light">Book a consultation</Link>
              <Link href={`/guides/${guides[2].slug}`} className="btn btn-outline-light">Questions to ask first</Link>
            </div>
          </div>
        </article>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-white py-16 lg:py-24" aria-labelledby="related-title">
          <div className="wrap">
            <h2 id="related-title" className="text-headline">More {t.categoryName?.toLowerCase()} treatments</h2>
            <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => {
                const rp = treatmentArt(r.slug, r.categorySlug);
                return (
                  <li key={r.slug}>
                    <Link href={`/treatments/${r.slug}`} className="group lift block">
                      <div className="frame aspect-[4/3]">
                        <Image src={rp.src} alt="" fill sizes="(min-width: 1024px) 30vw, 92vw" className="object-cover" />
                      </div>
                      <h3 className="mt-5 text-title transition-colors group-hover:text-lagoon-deep">{r.title}</h3>
                      <p className="mt-2 text-[1rem] leading-relaxed text-body">{r.summary}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <JsonLd data={procedureJsonLd(t, siteUrl)} />
      {approved && t.faqs.length > 0 && <JsonLd data={faqJsonLd(t.faqs)} />}
    </>
  );
}
