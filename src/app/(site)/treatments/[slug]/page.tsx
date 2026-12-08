import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getClinic, getDoctor, getTreatment, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { telHref, whatsappHref } from "@/lib/links";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { ContourArt } from "@/components/site/art";
import { Reveal, RevealWords } from "@/components/site/motion";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getTreatments()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getTreatment((await params).slug);
  if (!t) return { title: "Treatment not found" };
  return pageMetadata({
    path: `/treatments/${t.slug}`,
    title: t.seoTitle || `${t.title} in Patel Nagar, New Delhi`,
    description: t.seoDescription || `${t.summary} Consultations with Dr. Charanjeev Sobti at Amulya Clinic, East Patel Nagar, New Delhi.`,
    absoluteTitle: Boolean(t.seoTitle),
  });
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section">
      <div id={id} className="scroll-mt-28 border-t border-line pt-10">
        <h2 className="text-title text-forest-950">{title}</h2>
        <div className="mt-6">{children}</div>
      </div>
    </Reveal>
  );
}

const Md = ({ md }: { md: string | null }) => <div className="prose-clinic" dangerouslySetInnerHTML={{ __html: renderMarkdown(md) }} />;

export default async function TreatmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, all, clinic, doctor] = await Promise.all([getTreatment(slug), getTreatments(), getClinic(), getDoctor()]);
  if (!t) notFound();
  const related = all.filter((x) => x.categorySlug === t.categorySlug && x.slug !== t.slug).slice(0, 4);
  const approved = t.clinicallyApproved;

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
    ...(approved && (t.benefits || t.risks) ? [{ id: "benefits-risks", title: "Potential benefits and risks" }] : []),
    ...(approved && t.recovery ? [{ id: "recovery", title: "Recovery" }] : []),
    ...(approved && t.faqs.length ? [{ id: "faqs", title: "FAQs" }] : []),
    { id: "doctor", title: "Your surgeon" },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-forest-950 pt-[76px] text-ivory">
        <ContourArt seed={t.slug} tone="dark" className="absolute inset-y-0 right-0 h-full w-full opacity-60 lg:w-[62%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-950/20" />
        <div className="container-x relative pb-20 pt-12 lg:pb-28 lg:pt-20">
          <Breadcrumbs tone="light" siteUrl={siteUrl} items={[{ name: "Treatments", href: "/treatments" }, { name: t.title, href: `/treatments/${t.slug}` }]} />
          <p className="eyebrow mt-10 !text-bronze-300">{t.categoryName}</p>
          <h1 className="mt-5 max-w-4xl text-[clamp(3rem,1.6rem+5vw,6.25rem)] leading-[0.95]"><RevealWords text={t.title} /></h1>
          <Reveal delay={0.35}><p className="mt-8 max-w-2xl text-[1.15rem] leading-relaxed text-ivory/75">{t.summary}</p></Reveal>
          <Reveal delay={0.5} className="mt-10 flex flex-wrap gap-4">
            <Link href={`/book-appointment?treatment=${t.slug}`} className="btn btn-bronze">Enquire about {t.title.toLowerCase().length < 26 ? t.title : "this treatment"} <ArrowRight className="size-4" aria-hidden /></Link>
            <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light"><MessageCircle className="size-4" aria-hidden />WhatsApp</a>
          </Reveal>
        </div>
      </section>

      <div className="container-x grid gap-14 py-20 lg:grid-cols-12 lg:py-28">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="lg:sticky lg:top-28">
            <p className="text-[0.72rem] font-semibold tracking-[0.18em] text-muted uppercase">On this page</p>
            <ol className="mt-4 space-y-2.5 border-l border-line">
              {toc.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="-ml-px block border-l border-transparent pl-4 text-[0.92rem] text-ink-soft hover:border-forest-900 hover:text-forest-950">{s.title}</a></li>
              ))}
            </ol>
            <div className="mt-10 hidden border border-line bg-ivory p-5 lg:block">
              <p className="font-serif text-xl leading-tight text-forest-950">Questions about {t.title}?</p>
              <a href={telHref(clinic)} className="mt-4 flex items-center gap-2 text-sm font-semibold text-forest-900"><Phone className="size-4" aria-hidden />{clinic.phoneDisplay}</a>
              <Link href={`/book-appointment?treatment=${t.slug}`} className="link-underline mt-3 text-sm">Send an enquiry</Link>
            </div>
          </nav>
        </aside>

        <article className="space-y-14 lg:col-span-8 lg:col-start-5">
          {!approved && (
            <Reveal>
              <div className="flex gap-4 border border-forest-900/15 bg-forest-100/40 p-6">
                <ShieldCheck className="mt-1 size-5 shrink-0 text-forest-700" aria-hidden />
                <div>
                  <p className="font-semibold text-forest-950">Detailed clinical information</p>
                  <p className="mt-2 leading-relaxed text-ink-soft">
                    Information about what {t.title.toLowerCase()} involves, its risks and recovery is being reviewed by Dr. Sobti before it is published here.
                    In the meantime, all of this is explained in person during your consultation, where your suitability is assessed individually.
                  </p>
                </div>
              </div>
            </Reveal>
          )}

          {sections.map((s) => (
            <Section key={s.id} id={s.id} title={s.title}><Md md={s.body} /></Section>
          ))}

          {approved && (t.benefits || t.risks) && (
            <Section id="benefits-risks" title="Potential benefits and risks">
              <div className="grid gap-8 md:grid-cols-2">
                {t.benefits && <div><h3 className="font-sans text-sm font-bold tracking-[0.14em] text-bronze-700 uppercase">Potential benefits</h3><div className="mt-3"><Md md={t.benefits} /></div></div>}
                {t.risks && <div><h3 className="font-sans text-sm font-bold tracking-[0.14em] text-bronze-700 uppercase">Risks to discuss</h3><div className="mt-3"><Md md={t.risks} /></div></div>}
              </div>
              <p className="mt-6 text-[0.85rem] text-muted">Individual results vary and no outcome can be guaranteed.</p>
            </Section>
          )}
          {approved && t.recovery && <Section id="recovery" title="Recovery"><Md md={t.recovery} /></Section>}
          {approved && t.faqs.length > 0 && (
            <Section id="faqs" title="Frequently asked questions">
              <div className="divide-y divide-line border-y border-line">
                {t.faqs.map((f) => (
                  <details key={f.q} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-serif text-[1.35rem] leading-snug text-forest-950">
                      {f.q}<span className="mt-1 text-xl text-bronze-700 transition-transform group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="mt-4 leading-relaxed text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </Section>
          )}

          <Section id="doctor" title="Your surgeon">
            <div className="grid items-center gap-6 sm:grid-cols-[9rem_1fr]">
              <div className="arch relative aspect-[4/5] w-36 overflow-hidden bg-forest-100">
                <Image src={doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait.jpg"} alt={doctor.portraitAlt ?? doctor.fullName} fill sizes="144px" className="object-cover object-top" />
              </div>
              <div>
                <p className="font-serif text-2xl text-forest-950">{doctor.fullName}</p>
                <p className="text-sm text-muted">{doctor.displayTitle}</p>
                <p className="mt-3 leading-relaxed text-ink-soft">{doctor.shortBio}</p>
                <Link href="/dr-charanjeev-sobti" className="link-underline mt-4 text-sm">Read profile <ArrowUpRight className="size-4" /></Link>
              </div>
            </div>
          </Section>

          <Reveal>
            <div className="relative overflow-hidden bg-forest-950 p-8 text-ivory sm:p-12">
              <ContourArt seed={`${t.slug}-cta`} tone="dark" className="absolute inset-0 h-full w-full opacity-40" />
              <div className="relative">
                <p className="font-serif text-[2.2rem] leading-tight">Discuss {t.title} with Dr. Sobti</p>
                <p className="mt-3 max-w-lg text-ivory/70">Send an enquiry and the clinic will contact you to arrange a consultation. An enquiry is not a confirmed appointment.</p>
                <Link href={`/book-appointment?treatment=${t.slug}`} className="btn btn-bronze mt-8">Request a consultation</Link>
              </div>
            </div>
          </Reveal>
        </article>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-ivory py-20">
          <div className="container-x">
            <p className="eyebrow">Related treatments</p>
            <ul className="mt-8 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <li key={r.slug} className="bg-ivory">
                  <Link href={`/treatments/${r.slug}`} className="group relative block h-full overflow-hidden p-6">
                    <ContourArt seed={r.slug} className="absolute -right-10 -bottom-10 size-48 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                    <p className="relative font-serif text-[1.6rem] leading-tight text-forest-950">{r.title}</p>
                    <p className="relative mt-3 text-[0.9rem] leading-relaxed text-muted">{r.summary}</p>
                    <ArrowUpRight className="relative mt-6 size-5 text-forest-900 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: t.title,
          url: `${siteUrl}/treatments/${t.slug}`,
          description: t.summary,
          lastReviewed: approved ? t.updatedAt.slice(0, 10) : undefined,
          about: { "@type": "MedicalProcedure", name: t.title },
          publisher: { "@id": `${siteUrl}/#clinic` },
        }}
      />
    </>
  );
}
