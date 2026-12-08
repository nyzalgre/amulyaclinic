import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { getArticles, getCategories, getClinic, getContent, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { directionsHref, fullAddress, mapEmbedSrc, telHref, whatsappHref } from "@/lib/links";
import { art, categoryArt } from "@/content/art";
import { faceAreas } from "@/content/areas";
import { guides } from "@/content/guides";
import { AreaExplorer } from "@/components/site/AreaExplorer";
import { ProcessSteps } from "@/components/site/ProcessSteps";
import { MarkingLine } from "@/components/site/MarkingLine";
import { EnterWords } from "@/components/site/enter";
import { MapFacade } from "@/components/site/MapFacade";
import { AppointmentForm } from "@/components/forms/EnquiryForms";
import { JsonLd } from "@/components/site/seo";
import { clinicJsonLd, websiteJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/",
    absoluteTitle: true,
    title: "Plastic Surgery Clinic in Patel Nagar, New Delhi | Dr. Charanjeev Sobti | Amulya Clinic",
    description:
      "Plastic, cosmetic and reconstructive surgery with Dr. Charanjeev Sobti at Amulya Clinic, East Patel Nagar, New Delhi. Rhinoplasty, gynecomastia, liposuction, hair transplant, scar and cleft surgery. Book a consultation.",
  });
}

type Hero = { eyebrow: string; heading: string; subheading: string; primaryCta: string; secondaryCta: string };
type Block = { heading: string; body: string };
type Process = { heading: string; steps: { title: string; body: string }[] };

const style = (vars: Record<string, string | number>) => vars as React.CSSProperties;

export default async function HomePage() {
  const [clinic, doctor, treatments, categories, articles, hero, intro, process, cta] = await Promise.all([
    getClinic(), getDoctor(), getTreatments(), getCategories(), getArticles(),
    getContent<Hero>("home.hero"), getContent<Block>("home.intro"), getContent<Process>("home.process"), getContent<Block>("home.cta"),
  ]);

  const bySlug = new Map(treatments.map((t) => [t.slug, t]));
  const areas = faceAreas
    .map(({ slugs, ...a }) => ({ ...a, treatments: slugs.flatMap((s) => (bySlug.get(s) ? [{ slug: s, title: bySlug.get(s)!.title }] : [])) }))
    .filter((a) => a.treatments.length);
  const others = categories
    .filter((c) => c.slug !== "face")
    .map((c) => ({ slug: c.slug, name: c.name, count: treatments.filter((t) => t.categorySlug === c.slug).length }))
    .filter((c) => c.count);
  const portrait = doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-mist.webp";
  const verifiedQuals = doctor.qualifications.filter((q) => q.label);

  return (
    <>
      <JsonLd data={[clinicJsonLd(clinic, doctor, siteUrl), websiteJsonLd(siteUrl)]} />

      {/* ───────── 1. Hero ───────── */}
      <section className="relative overflow-hidden pt-[76px]" aria-labelledby="hero-title">
        <div className="wrap grid min-h-[calc(100svh-76px)] items-center gap-10 pb-10 pt-6 lg:grid-cols-12 lg:gap-8 lg:pb-12">
          <div className="relative z-10 lg:col-span-7">
            <p className="kicker enter-fade flex items-center gap-2" style={style({ "--d": "0.05s" })}>
              <MapPin className="size-4" aria-hidden /> {hero.eyebrow}
            </p>
            <h1 id="hero-title" className="mt-5 text-[clamp(2.6rem,1.5rem+3.9vw,5.1rem)] leading-[1.02] tracking-[-0.025em]">
              <EnterWords text={hero.heading} />
            </h1>
            <p className="enter-fade mt-7 max-w-xl text-lead text-body" style={style({ "--d": "0.7s" })}>{hero.subheading}</p>
            <div className="enter-fade mt-9 flex flex-wrap items-center gap-3" style={style({ "--d": "0.85s" })}>
              <Link href="/book-appointment" className="btn btn-primary">
                {hero.primaryCta} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <MessageCircle className="size-4 text-lagoon-deep" aria-hidden /> WhatsApp the clinic
              </a>
            </div>
            <p className="enter-fade mt-8 text-[0.9375rem] text-muted" style={style({ "--d": "1s" })}>
              Call <a href={telHref(clinic)} className="font-semibold text-ink underline decoration-lagoon/60 underline-offset-4 hover:decoration-ink">{clinic.phoneDisplay}</a> to ask about a consultation time.
            </p>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[520px] lg:mr-0">
              <div className="frame enter-wipe aspect-[4/5] max-h-[76svh] w-full bg-mist">
                <Image
                  src={portrait}
                  alt={doctor.portraitAlt ?? `${doctor.fullName}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 38vw, 92vw"
                  className="object-cover object-[50%_18%]"
                />
              </div>
              <MarkingLine
                d="M18 630 C -4 450, 20 260, 105 160 S 300 22, 505 52"
                viewBox="0 0 520 650"
                className="pointer-events-none absolute inset-0 size-full"
                delay={0.9}
              />
              <div className="enter-fade absolute bottom-4 left-4 rounded-[10px] bg-white/95 px-4 py-3 shadow-[0_16px_40px_-24px_rgb(13_42_48/0.6)]" style={style({ "--d": "1.1s" })}>
                <p className="font-display text-[1.25rem] leading-tight text-ink">{doctor.fullName}</p>
                <p className="text-[0.875rem] text-muted">{doctor.displayTitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 2. Explore by area (moment: the 3D relief) ───────── */}
      <section className="border-t border-line py-20 lg:py-28" aria-labelledby="areas-title">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 id="areas-title" className="text-headline lg:col-span-6">Start with the part of you that you&apos;re thinking about</h2>
            <p className="max-w-md text-lead text-body lg:col-span-5 lg:col-start-8">
              Choose an area to see the treatments the clinic offers for it. Each page explains what the procedure involves and how to arrange a consultation.
            </p>
          </div>
          <div className="mt-12 lg:mt-14">
            <AreaExplorer areas={areas} others={others} />
          </div>
        </div>
      </section>

      {/* ───────── 3. Treatments by area ───────── */}
      <section className="bg-white py-20 lg:py-28" aria-labelledby="treat-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="treat-title" className="max-w-2xl text-headline">{treatments.length} treatments across {categories.length} areas</h2>
            <Link href="/treatments" className="link-draw">See every treatment <ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const list = treatments.filter((t) => t.categorySlug === c.slug);
              if (!list.length) return null;
              const pic = art[categoryArt[c.slug] ?? "face"];
              return (
                <li key={c.slug}>
                  <Link href={`/treatments?category=${c.slug}`} className="group lift block">
                    <div className="frame aspect-[4/3]">
                      <Image src={pic.src} alt={pic.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" className="object-cover" />
                    </div>
                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <h3 className="text-title transition-colors group-hover:text-lagoon-deep">{c.name}</h3>
                      <span className="text-[0.9375rem] text-muted">{list.length} {list.length === 1 ? "treatment" : "treatments"}</span>
                    </div>
                    <p className="mt-2 text-[1rem] leading-relaxed text-body">{list.map((t) => t.title).join(", ")}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ───────── 4. The surgeon (brand band) ───────── */}
      <section className="bg-ink py-20 text-porcelain lg:py-28" aria-labelledby="doctor-title">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Link href="/dr-charanjeev-sobti" className="group block" aria-label={`About ${doctor.fullName}`}>
              <div className="frame aspect-[16/10] bg-ink-2">
                <Image src="/images/doctor/dr-sobti-consultation.webp" alt="Dr. Charanjeev Sobti speaking at his consultation desk" fill sizes="(min-width: 1024px) 55vw, 92vw" className="object-cover" />
              </div>
            </Link>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[0.9375rem] font-medium text-lagoon-soft">Your surgeon</p>
            <h2 id="doctor-title" className="mt-3 text-headline text-porcelain">{doctor.fullName}</h2>
            <p className="mt-6 text-lead text-porcelain/80">{intro.body}</p>
            {verifiedQuals.length > 0 && (
              <ul className="mt-7 flex flex-wrap gap-2" aria-label="Qualifications">
                {verifiedQuals.map((q) => (
                  <li key={q.label} className="rounded-[4px] border border-porcelain/20 px-3 py-1.5 text-[0.875rem] text-porcelain/90">{q.label}</li>
                ))}
              </ul>
            )}
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/dr-charanjeev-sobti" className="btn btn-light">Read about Dr. Sobti</Link>
              <Link href="/about" className="btn btn-outline-light">About the clinic</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 5. Process (moment: the marking line draws) ───────── */}
      <section className="py-20 lg:py-28" aria-labelledby="process-title">
        <div className="wrap">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <h2 id="process-title" className="text-headline lg:col-span-6">{process.heading}</h2>
            <p className="max-w-md text-lead text-body lg:col-span-5 lg:col-start-8">{cta.body}</p>
          </div>
          <div className="mt-14 lg:mt-20">
            <ProcessSteps steps={process.steps} />
          </div>
          <div className="mt-16 grid gap-6 lg:grid-cols-12">
            <div className="frame aspect-[16/7] lg:col-span-8">
              <Image src={art.aftercare.src} alt={art.aftercare.alt} fill sizes="(min-width: 1024px) 60vw, 92vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-end gap-4 lg:col-span-4">
              <p className="text-[1rem] leading-relaxed text-body">
                Not sure what to ask? Our printable checklist covers what to bring and what usually happens at a first consultation.
              </p>
              <Link href={`/guides/${guides[1].slug}`} className="link-draw self-start">Open the consultation checklist <ArrowUpRight className="size-4" aria-hidden /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 6. Patient guides ───────── */}
      <section className="border-t border-line bg-white py-20 lg:py-28" aria-labelledby="guides-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="guides-title" className="max-w-2xl text-headline">Read before your consultation</h2>
            <Link href="/guides" className="link-draw">All patient guides <ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-3">
            {[...guides.map((g) => ({ href: `/guides/${g.slug}`, title: g.title, text: g.description, pic: art[g.art], meta: `${g.readingMinutes} min read` })),
              ...articles.slice(0, 3).map((a) => ({ href: `/articles/${a.slug}`, title: a.title, text: a.excerpt, pic: art.profile, meta: "Article" }))]
              .slice(0, 3)
              .map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="group lift block">
                    <div className="frame aspect-[4/3]">
                      <Image src={g.pic.src} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover" />
                    </div>
                    <p className="mt-5 text-[0.9375rem] text-muted">{g.meta}</p>
                    <h3 className="mt-1 text-title transition-colors group-hover:text-lagoon-deep">{g.title}</h3>
                    <p className="mt-3 text-[1rem] leading-relaxed text-body">{g.text}</p>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* ───────── 7. Visit ───────── */}
      <section className="py-20 lg:py-28" aria-labelledby="visit-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h2 id="visit-title" className="text-headline">Visit the clinic in East Patel Nagar</h2>
            <address className="mt-7 text-lead not-italic text-body">{fullAddress(clinic)}</address>
            <dl className="mt-8 divide-y divide-line border-y border-line text-[1rem]">
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                <dt className="text-muted">Phone and WhatsApp</dt>
                <dd><a href={telHref(clinic)} className="font-semibold text-ink hover:text-lagoon-deep">{clinic.phoneDisplay}</a></dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                <dt className="text-muted">Email</dt>
                <dd><a href={`mailto:${clinic.email}`} className="font-semibold text-ink hover:text-lagoon-deep">{clinic.email}</a></dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
                <dt className="text-muted">Consultation times</dt>
                <dd className="text-ink">
                  {clinic.openingHours?.length
                    ? clinic.openingHours.map((h) => <span key={h.days} className="block text-right">{h.days}: {h.hours}</span>)
                    : "Call the clinic to arrange a time"}
                </dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={directionsHref(clinic)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                <MapPin className="size-4" aria-hidden /> Get directions
              </a>
              <a href={telHref(clinic)} className="btn btn-secondary"><Phone className="size-4 text-lagoon-deep" aria-hidden /> Call the clinic</a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <MapFacade src={mapEmbedSrc(clinic)} label={fullAddress(clinic)} directions={directionsHref(clinic)} />
          </div>
        </div>
      </section>

      {/* ───────── 8. Enquiry ───────── */}
      <section className="bg-mist py-20 lg:py-28" id="enquire" aria-labelledby="enquire-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 id="enquire-title" className="text-headline">{cta.heading}</h2>
            <p className="mt-6 text-lead text-body">
              Leave your name and number and the clinic will call you to arrange a consultation. Sending this form does not book an appointment.
            </p>
            <div className="frame mt-10 hidden aspect-[4/5] lg:block">
              <Image src={art.loupe.src} alt="" fill sizes="28vw" className="object-cover" />
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] bg-white p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <AppointmentForm treatments={treatments.map(({ slug, title }) => ({ slug, title }))} sourcePage="/" />
          </div>
        </div>
      </section>
    </>
  );
}
