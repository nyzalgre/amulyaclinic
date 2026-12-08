import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getArticles, getCategories, getClinic, getContent, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { directionsHref, fullAddress, mapEmbedSrc, telHref, whatsappHref } from "@/lib/links";
import { HeroSculpture } from "@/components/site/HeroSculpture";
import { FlowLines } from "@/components/site/art";
import { ParallaxImage, Reveal, RevealWords } from "@/components/site/motion";
import { TreatmentFinder } from "@/components/site/TreatmentFinder";
import { MapFacade } from "@/components/site/MapFacade";
import { AppointmentForm } from "@/components/forms/EnquiryForms";
import { JsonLd } from "@/components/site/seo";
import { clinicJsonLd } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/",
    absoluteTitle: true,
    title: "Amulya Clinic — Plastic & Reconstructive Surgery in Patel Nagar, New Delhi",
    description:
      "Plastic, reconstructive, cosmetic and aesthetic treatments at Amulya Clinic, East Patel Nagar, New Delhi, led by Dr. Charanjeev Sobti. Send an enquiry to arrange a consultation.",
  });
}

type Hero = { eyebrow: string; heading: string; subheading: string; primaryCta: string; secondaryCta: string };
type Block = { heading: string; body: string };
type Process = { heading: string; steps: { title: string; body: string }[] };

export default async function HomePage() {
  const [clinic, doctor, treatments, categories, articles, hero, intro, process, cta] = await Promise.all([
    getClinic(), getDoctor(), getTreatments(), getCategories(), getArticles(),
    getContent<Hero>("home.hero"), getContent<Block>("home.intro"), getContent<Process>("home.process"), getContent<Block>("home.cta"),
  ]);
  const headingWords = hero.heading.split(" ");
  const italicWord = headingWords[headingWords.length - 1]?.replace(/[.,]/g, "");

  return (
    <>
      <JsonLd data={clinicJsonLd(clinic, doctor, siteUrl)} />

      {/* ───────────── Hero ───────────── */}
      <section className="grain relative overflow-hidden bg-ivory pt-[76px]">
        <FlowLines className="absolute inset-x-0 top-24 h-[480px] w-full" />
        <div className="container-x relative grid min-h-[calc(100svh-76px)] items-center gap-12 pb-16 pt-10 lg:grid-cols-12 lg:gap-6 lg:pb-0 lg:pt-0">
          <div className="relative z-10 lg:col-span-7 lg:pb-24">
            <Reveal><p className="eyebrow">{hero.eyebrow}</p></Reveal>
            <h1 className="mt-6 text-display text-forest-950">
              <RevealWords text={hero.heading} italic={italicWord ? [italicWord] : []} />
            </h1>
            <Reveal delay={0.5}>
              <p className="mt-8 max-w-xl text-[1.12rem] leading-relaxed text-ink-soft">{hero.subheading}</p>
            </Reveal>
            <Reveal delay={0.65} className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/book-appointment" className="btn btn-primary">
                {hero.primaryCta} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/treatments" className="link-underline">{hero.secondaryCta}</Link>
            </Reveal>
            <Reveal delay={0.8} className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6 text-[0.88rem] text-ink-soft">
              <a href={telHref(clinic)} className="flex items-center gap-2 hover:text-forest-950"><Phone className="size-4 text-bronze-700" aria-hidden />{clinic.phoneDisplay}</a>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-forest-950"><MessageCircle className="size-4 text-bronze-700" aria-hidden />WhatsApp</a>
              <span className="flex items-center gap-2"><MapPin className="size-4 text-bronze-700" aria-hidden />East Patel Nagar, New Delhi</span>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5 lg:self-end">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px]">
              <div className="arch absolute inset-x-0 bottom-0 top-[14%] overflow-hidden bg-forest-900">
                <HeroSculpture className="absolute -right-[34%] -top-[14%] size-[86%] opacity-80" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-forest-950/70 to-transparent" />
              </div>
              <Image
                src="/images/doctor/dr-charanjeev-sobti-cutout.webp"
                alt={`${doctor.fullName}, ${doctor.displayTitle}`}
                width={773}
                height={819}
                priority
                sizes="(min-width: 1024px) 460px, 90vw"
                className="absolute bottom-0 left-1/2 w-[96%] -translate-x-1/2"
              />
              <div className="absolute -left-4 bottom-8 max-w-[15rem] bg-paper/95 px-5 py-4 shadow-[0_20px_50px_-25px_rgba(16,48,42,0.5)] backdrop-blur sm:-left-10">
                <p className="font-serif text-[1.35rem] leading-tight text-forest-950">{doctor.fullName}</p>
                <p className="mt-1 text-[0.78rem] tracking-wide text-muted">{doctor.displayTitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Treatment marquee ───────────── */}
      <div className="overflow-hidden border-y border-forest-800 bg-forest-950 py-5 text-ivory/80" aria-hidden>
        <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-serif text-[1.6rem] italic">
          {[...treatments, ...treatments].map((t, i) => (
            <span key={i} className="flex items-center gap-10">{t.title}<span className="size-1.5 rounded-full bg-bronze-500" /></span>
          ))}
        </div>
      </div>

      {/* ───────────── Introduction ───────────── */}
      <section className="py-24 lg:py-36">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal><p className="eyebrow">The clinic</p></Reveal>
            <Reveal delay={0.1}><h2 className="mt-5 text-headline text-forest-950">{intro.heading}</h2></Reveal>
            <Reveal delay={0.2}><p className="mt-8 text-[1.08rem] leading-[1.8] text-ink-soft">{intro.body}</p></Reveal>
            <Reveal delay={0.3}>
              <Link href="/about" className="link-underline mt-8">About Amulya Clinic <ArrowUpRight className="size-4" /></Link>
            </Reveal>
          </div>
          <div className="relative lg:col-span-6 lg:col-start-7">
            <ParallaxImage
              src="/images/doctor/dr-sobti-consultation.webp"
              alt="Dr. Charanjeev Sobti speaking with a patient at his consultation desk"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-[4/5] w-full lg:aspect-[5/6]"
            />
            <p className="mt-4 max-w-xs text-[0.8rem] text-muted">Consultations take place in person at the clinic in East Patel Nagar.</p>
          </div>
        </div>
      </section>

      {/* ───────────── Doctor preview ───────────── */}
      <section className="relative overflow-hidden bg-forest-950 py-24 text-ivory lg:py-32">
        <div className="container-x grid items-center gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="arch relative mx-auto aspect-[4/5] max-w-sm overflow-hidden bg-forest-800">
              <Image src={doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-hires.jpg"} alt={doctor.portraitAlt ?? doctor.fullName} fill sizes="(min-width:1024px) 30vw, 80vw" className="object-cover object-top" />
            </div>
          </Reveal>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal><p className="eyebrow !text-bronze-300">Lead surgeon</p></Reveal>
            <Reveal delay={0.1}><h2 className="mt-5 text-headline">{doctor.fullName}</h2></Reveal>
            <Reveal delay={0.2}><p className="mt-7 max-w-2xl text-[1.1rem] leading-[1.8] text-ivory/75">{doctor.shortBio}</p></Reveal>
            {doctor.qualifications.length > 0 && (
              <Reveal delay={0.25}>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {doctor.qualifications.map((q) => (
                    <li key={q.label} className="rounded-full border border-ivory/20 px-4 py-1.5 text-[0.82rem] text-ivory/85">{q.label}</li>
                  ))}
                </ul>
              </Reveal>
            )}
            <Reveal delay={0.3} className="mt-10 flex flex-wrap gap-4">
              <Link href="/dr-charanjeev-sobti" className="btn btn-bronze">Meet Dr. Sobti</Link>
              <Link href="/book-appointment" className="btn btn-ghost-light">Request a consultation</Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Treatment categories + discovery ───────────── */}
      <section className="py-24 lg:py-36" id="treatments">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Reveal><p className="eyebrow">Treatments</p></Reveal>
              <Reveal delay={0.1}><h2 className="mt-5 text-headline text-forest-950">Find the treatment you&apos;re <span className="italic text-bronze-700">considering</span></h2></Reveal>
            </div>
            <Reveal delay={0.2} className="lg:col-span-5 lg:col-start-8 lg:self-end">
              <p className="text-[1.02rem] leading-relaxed text-ink-soft">
                {treatments.length} treatments across {categories.length} areas — from facial and body procedures to reconstructive surgery. Each page explains how consultation works and how to enquire.
              </p>
            </Reveal>
          </div>
          <ul className="mt-14 grid grid-cols-2 border-t border-l border-line sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((c, i) => {
              const count = treatments.filter((t) => t.categorySlug === c.slug).length;
              return (
                <Reveal as="li" key={c.slug} delay={i * 0.05} className="border-r border-b border-line">
                  <Link href={`/treatments?category=${c.slug}`} className="group flex h-full flex-col justify-between gap-8 p-5 transition-colors hover:bg-forest-950 hover:text-ivory sm:p-6">
                    <span className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase group-hover:text-bronze-300">{String(count).padStart(2, "0")} treatments</span>
                    <span className="flex items-end justify-between gap-2 font-serif text-[1.5rem] leading-tight text-forest-950 group-hover:text-ivory">
                      {c.name}<ArrowUpRight className="size-5 shrink-0 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
          <div className="mt-20">
            <TreatmentFinder
              variant="compact"
              items={treatments.map(({ slug, title, summary, categorySlug, categoryName }) => ({ slug, title, summary, categorySlug, categoryName }))}
              categories={categories}
            />
          </div>
        </div>
      </section>

      {/* ───────────── Patient-care process ───────────── */}
      <section className="grain bg-sand/60 py-24 lg:py-32">
        <div className="container-x">
          <Reveal><p className="eyebrow">Patient care</p></Reveal>
          <Reveal delay={0.1}><h2 className="mt-5 max-w-3xl text-headline text-forest-950">{process.heading}</h2></Reveal>
          <ol className="mt-16 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="bg-sand/60 p-7 lg:p-8">
                <span className="font-serif text-[2.2rem] text-bronze-700 italic">{["i", "ii", "iii", "iv", "v", "vi"][i]}.</span>
                <h3 className="mt-6 font-sans text-[1.05rem] font-bold text-forest-950">{s.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Verified clinic information ───────────── */}
      <section className="py-24 lg:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal><p className="eyebrow">Visit the clinic</p></Reveal>
            <Reveal delay={0.1}><h2 className="mt-5 text-headline text-forest-950">East Patel Nagar, <span className="italic">New Delhi</span></h2></Reveal>
            <dl className="mt-10 divide-y divide-line border-y border-line">
              {[
                { icon: MapPin, term: "Address", desc: <address className="not-italic">{fullAddress(clinic)}</address> },
                { icon: Phone, term: "Phone & WhatsApp", desc: <a href={telHref(clinic)} className="hover:underline">{clinic.phoneDisplay}</a> },
                { icon: Mail, term: "Email", desc: <a href={`mailto:${clinic.email}`} className="break-all hover:underline">{clinic.email}</a> },
                {
                  icon: Clock, term: "Consultation timings",
                  desc: clinic.openingHours?.length
                    ? <ul>{clinic.openingHours.map((h) => <li key={h.days}>{h.days}: {h.hours}</li>)}</ul>
                    : <span>Please call the clinic to confirm current timings.</span>,
                },
              ].map(({ icon: Icon, term, desc }) => (
                <div key={term} className="grid grid-cols-[1.5rem_1fr] gap-4 py-5">
                  <Icon className="mt-0.5 size-4 text-bronze-700" aria-hidden />
                  <div>
                    <dt className="text-[0.75rem] font-semibold tracking-[0.14em] text-muted uppercase">{term}</dt>
                    <dd className="mt-1.5 text-[1rem] text-ink">{desc}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <Reveal delay={0.15} className="lg:col-span-7">
            <MapFacade src={mapEmbedSrc(clinic)} label={fullAddress(clinic)} directions={directionsHref(clinic)} />
          </Reveal>
        </div>
      </section>

      {/* ───────────── Articles (only clinically approved) ───────────── */}
      {articles.length > 0 && (
        <section className="border-t border-line py-24 lg:py-32">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Reveal><p className="eyebrow">Articles</p></Reveal>
                <Reveal delay={0.1}><h2 className="mt-5 text-headline text-forest-950">Read before you <span className="italic">decide</span></h2></Reveal>
              </div>
              <Link href="/articles" className="link-underline">All articles <ArrowUpRight className="size-4" /></Link>
            </div>
            <ul className="mt-14 grid gap-10 md:grid-cols-3">
              {articles.slice(0, 3).map((a, i) => (
                <Reveal as="li" key={a.slug} delay={i * 0.08}>
                  <Link href={`/articles/${a.slug}`} className="group block border-t border-forest-900 pt-6">
                    <time dateTime={a.publishedAt} className="text-[0.78rem] text-muted">
                      {new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </time>
                    <h3 className="mt-3 text-[1.7rem] leading-tight text-forest-950 group-hover:underline group-hover:decoration-bronze-500 group-hover:underline-offset-4">{a.title}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{a.excerpt}</p>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────────── Enquiry ───────────── */}
      <section className="bg-ivory py-24 lg:py-32" id="enquire">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal><p className="eyebrow">Enquire</p></Reveal>
            <Reveal delay={0.1}><h2 className="mt-5 text-headline text-forest-950">{cta.heading}</h2></Reveal>
            <Reveal delay={0.2}><p className="mt-6 leading-relaxed text-ink-soft">{cta.body}</p></Reveal>
            <Reveal delay={0.3} className="mt-8 space-y-3 text-[0.95rem]">
              <a href={telHref(clinic)} className="flex items-center gap-3 text-forest-900 hover:underline"><Phone className="size-4" aria-hidden />Call {clinic.phoneDisplay}</a>
              <a href={whatsappHref(clinic)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-forest-900 hover:underline"><MessageCircle className="size-4" aria-hidden />Message on WhatsApp</a>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <AppointmentForm treatments={treatments.map(({ slug, title }) => ({ slug, title }))} sourcePage="/" />
          </div>
        </div>
      </section>
    </>
  );
}
