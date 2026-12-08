import Link from "next/link";
import { getContent } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/motion";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({ path: "/faqs", title: "Frequently Asked Questions", description: "Answers to common questions about enquiries, consultations, timings and privacy at Amulya Clinic, New Delhi." });
}

export default async function FaqsPage() {
  const faqs = await getContent<{ q: string; a: string }[]>("faqs.general");
  return (
    <>
      <PageHero eyebrow="FAQs" title="Questions, answered" italic={["answered"]} intro="Practical information about enquiries, consultations and your privacy. Questions about a specific treatment are best answered in person." crumbs={[{ name: "FAQs", href: "/faqs" }]} siteUrl={siteUrl} />
      <section className="py-16 lg:py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="divide-y divide-line border-y border-line lg:col-span-8">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.03}>
                <details className="group py-6" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-serif text-[1.5rem] leading-snug text-forest-950 sm:text-[1.7rem]">
                    {f.q}<span className="mt-1 text-2xl text-bronze-700 transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-4 max-w-2xl leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
          <aside className="lg:col-span-3 lg:col-start-10">
            <div className="bg-forest-950 p-7 text-ivory lg:sticky lg:top-28">
              <p className="font-serif text-2xl leading-tight">Still have a question?</p>
              <p className="mt-3 text-[0.92rem] text-ivory/70">The clinic team can help by phone or message.</p>
              <Link href="/contact" className="btn btn-bronze mt-6 w-full">Contact the clinic</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
