import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCategories, getClinic, getContent, getDoctor, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { fullAddress } from "@/lib/links";
import { art, categoryArt } from "@/content/art";
import { PageHero } from "@/components/site/PageHero";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/about",
    title: "About Amulya Clinic, East Patel Nagar, New Delhi",
    description: "Amulya Clinic is a plastic, reconstructive and aesthetic surgery clinic in East Patel Nagar, New Delhi, led by Dr. Charanjeev Sobti.",
    og: { img: "sprout", kicker: "About the clinic", title: "Amulya Clinic, East Patel Nagar" },
  });
}

type About = { heading: string; lead: string; bodyMd: string };

export default async function AboutPage() {
  const [about, clinic, doctor, treatments, categories] = await Promise.all([
    getContent<About>("about.body"), getClinic(), getDoctor(), getTreatments(), getCategories(),
  ]);
  return (
    <>
      <PageHero title={about.heading} intro={about.lead} crumbs={[{ name: "About", href: "/about" }]} siteUrl={siteUrl} image={art.sprout} />

      <section className="border-t border-line py-16 lg:py-24" aria-labelledby="approach-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h2 id="approach-title" className="text-headline">How the clinic works</h2>
            <div className="prose-clinic mt-8 text-[1.125rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(about.bodyMd) }} />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="frame aspect-[4/5]">
              <Image src="/images/doctor/dr-sobti-consultation.webp" alt="Dr. Charanjeev Sobti at his consultation desk" fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24" aria-labelledby="areas-title">
        <div className="wrap">
          <h2 id="areas-title" className="text-headline">Areas of care</h2>
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const pic = art[categoryArt[c.slug] ?? "face"];
              const list = treatments.filter((t) => t.categorySlug === c.slug);
              return (
                <li key={c.slug}>
                  <Link href={`/treatments?category=${c.slug}`} className="group lift block">
                    <div className="frame aspect-[4/3]"><Image src={pic.src} alt="" fill sizes="(min-width:1024px) 30vw, 92vw" className="object-cover" /></div>
                    <h3 className="mt-5 text-title transition-colors group-hover:text-lagoon-deep">{c.name}</h3>
                    <p className="mt-2 text-[1rem] text-body">{c.description}</p>
                    <p className="mt-2 text-[0.9375rem] text-muted">{list.map((t) => t.title).join(", ")}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="py-16 lg:py-24" aria-labelledby="lead-title">
        <div className="wrap grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="frame aspect-[4/5] max-w-sm">
              <Image src={doctor.portraitUrl ?? "/images/doctor/dr-charanjeev-sobti-portrait-mist.webp"} alt={doctor.portraitAlt ?? doctor.fullName} fill sizes="(min-width:1024px) 28vw, 80vw" className="object-cover object-top" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <p className="kicker">Lead surgeon</p>
            <h2 id="lead-title" className="mt-3 text-headline">{doctor.fullName}</h2>
            <p className="mt-6 text-lead text-body">{doctor.shortBio}</p>
            <Link href="/dr-charanjeev-sobti" className="link-draw mt-6">Read Dr. Sobti&apos;s profile <ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="border-t border-line pt-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <p className="text-[0.9375rem] font-semibold text-ink">Clinic address</p>
            <address className="mt-2 not-italic leading-relaxed text-body">{fullAddress(clinic)}</address>
            <Link href="/contact" className="link-draw mt-4 text-[0.9375rem]">Contact and directions</Link>
          </div>
        </div>
      </section>
    </>
  );
}
