import Link from "next/link";
import { getContent } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd } from "@/lib/structured-data";
import { PageHero } from "@/components/site/PageHero";
import { JsonLd } from "@/components/site/seo";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/faqs",
    title: "Frequently Asked Questions",
    description: "Answers about enquiries, consultations, costs, timings and privacy at Amulya Clinic, East Patel Nagar, New Delhi.",
    og: { img: "silk", kicker: "FAQs", title: "Questions about Amulya Clinic, answered" },
  });
}

export default async function FaqsPage() {
  const faqs = await getContent<{ q: string; a: string }[]>("faqs.general");
  return (
    <>
      <PageHero
        title="Questions about the clinic"
        intro="Practical answers about enquiries, consultations and your privacy. Questions about a specific treatment are best answered in person."
        crumbs={[{ name: "FAQs", href: "/faqs" }]}
        siteUrl={siteUrl}
      />
      <section className="border-t border-line py-16 lg:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="divide-y divide-line border-y border-line lg:col-span-8">
            {faqs.map((f, i) => (
              <details key={f.q} className="group py-6" open={i === 0}>
                <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 font-display text-[1.5rem] leading-snug text-ink sm:text-[1.75rem]">
                  {f.q}<span className="mt-1 text-2xl text-lagoon-deep transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-body">{f.a}</p>
              </details>
            ))}
          </div>
          <aside className="lg:col-span-3 lg:col-start-10">
            <div className="rounded-[var(--radius-card)] bg-ink p-7 text-porcelain lg:sticky lg:top-28">
              <p className="font-display text-[1.5rem] leading-tight">Still have a question?</p>
              <p className="mt-3 text-[0.9375rem] text-porcelain/75">The clinic can help by phone or message.</p>
              <Link href="/contact" className="btn btn-light mt-6 w-full">Contact the clinic</Link>
              <Link href="/guides" className="btn btn-outline-light mt-3 w-full">Read the patient guides</Link>
            </div>
          </aside>
        </div>
      </section>
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}
