import Link from "next/link";
import { getCategories, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/site/PageHero";
import { TreatmentFinder } from "@/components/site/TreatmentFinder";
import { JsonLd } from "@/components/site/seo";

export async function generateMetadata() {
  return pageMetadata({
    path: "/treatments",
    title: "Treatments",
    description: "Plastic, reconstructive, cosmetic and aesthetic treatments offered at Amulya Clinic, East Patel Nagar, New Delhi.",
  });
}

export default async function TreatmentsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, treatments, categories] = await Promise.all([searchParams, getTreatments(), getCategories()]);
  return (
    <>
      <PageHero
        eyebrow="Treatments"
        title="Treatments at Amulya Clinic"
        italic={["Amulya", "Clinic"]}
        intro="Explore the treatments the clinic offers. Each page explains how consultation and assessment work — suitability for any procedure is decided only after you meet the surgeon."
        crumbs={[{ name: "Treatments", href: "/treatments" }]}
        siteUrl={siteUrl}
      />
      <section className="py-20 lg:py-28">
        <div className="container-x">
          <TreatmentFinder
            initialCategory={category}
            items={treatments.map(({ slug, title, summary, categorySlug, categoryName }) => ({ slug, title, summary, categorySlug, categoryName }))}
            categories={categories}
          />
          <div className="mt-20 grid gap-6 border-t border-line pt-10 md:grid-cols-2">
            <p className="font-serif text-[1.9rem] leading-tight text-forest-950">Not sure which treatment is right for you?</p>
            <div>
              <p className="leading-relaxed text-ink-soft">That&apos;s what the consultation is for. Send an enquiry describing what you&apos;d like to discuss — the clinic will call you to arrange a time.</p>
              <Link href="/book-appointment" className="btn btn-primary mt-6">Request a consultation</Link>
            </div>
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: treatments.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/treatments/${t.slug}`, name: t.title })),
        }}
      />
    </>
  );
}
