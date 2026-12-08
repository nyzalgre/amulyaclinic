import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories, getClinic, getContent, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { fullAddress } from "@/lib/links";
import { PageHero } from "@/components/site/PageHero";
import { ParallaxImage, Reveal } from "@/components/site/motion";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/about",
    title: "About Amulya Clinic",
    description: "Amulya Clinic is a plastic, reconstructive and aesthetic surgery clinic in East Patel Nagar, New Delhi, led by Dr. Charanjeev Sobti.",
  });
}

type About = { heading: string; lead: string; bodyMd: string };

export default async function AboutPage() {
  const [about, clinic, doctor, treatments, categories] = await Promise.all([
    getContent<About>("about.body"), getClinic(), getDoctor(), getTreatments(), getCategories(),
  ]);
  return (
    <>
      <PageHero eyebrow="About" title={about.heading} italic={["Clinic"]} intro={about.lead} crumbs={[{ name: "About", href: "/about" }]} siteUrl={siteUrl} />

      <section className="py-20 lg:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="prose-clinic max-w-none text-[1.1rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(about.bodyMd) }} />
          </Reveal>
          <div className="lg:col-span-5 lg:col-start-8">
            <ParallaxImage src="/images/doctor/dr-sobti-consultation.webp" alt="Dr. Charanjeev Sobti at his consultation desk" sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[4/5]" strength={40} />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-ivory py-20">
        <div className="container-x">
          <p className="eyebrow">Areas of care</p>
          <ul className="mt-8 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug} className="bg-ivory p-7">
                <p className="font-serif text-[1.7rem] text-forest-950">{c.name}</p>
                <p className="mt-2 text-[0.92rem] text-muted">{c.description}</p>
                <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.9rem]">
                  {treatments.filter((t) => t.categorySlug === c.slug).map((t) => (
                    <li key={t.slug}><Link href={`/treatments/${t.slug}`} className="text-forest-800 underline decoration-line underline-offset-4 hover:decoration-forest-800">{t.title}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="arch relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden bg-forest-100 lg:col-span-3">
            <Image src={doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait.jpg"} alt={doctor.portraitAlt ?? doctor.fullName} fill sizes="320px" className="object-cover object-top" />
          </div>
          <div className="lg:col-span-6 lg:col-start-5">
            <p className="eyebrow">Lead surgeon</p>
            <h2 className="mt-4 text-headline text-forest-950">{doctor.fullName}</h2>
            <p className="mt-6 leading-relaxed text-ink-soft">{doctor.shortBio}</p>
            <Link href="/dr-charanjeev-sobti" className="link-underline mt-6">Read Dr. Sobti&apos;s profile <ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="border-t border-line pt-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <p className="text-[0.75rem] font-semibold tracking-[0.14em] text-muted uppercase">Clinic address</p>
            <address className="mt-2 not-italic leading-relaxed text-ink">{fullAddress(clinic)}</address>
            <Link href="/contact" className="link-underline mt-4 text-sm">Contact & directions</Link>
          </div>
        </div>
      </section>
    </>
  );
}
