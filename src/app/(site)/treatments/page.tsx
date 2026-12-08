import Link from "next/link";
import { getCategories, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { art, treatmentArt } from "@/content/art";
import { PageHero } from "@/components/site/PageHero";
import { TreatmentFinder } from "@/components/site/TreatmentFinder";
import { JsonLd } from "@/components/site/seo";

export async function generateMetadata() {
  return pageMetadata({
    path: "/treatments",
    title: "Plastic and Cosmetic Surgery Treatments in New Delhi",
    description:
      "Rhinoplasty, blepharoplasty, facelift, gynecomastia surgery, liposuction, breast surgery, hair transplant, scar and mole removal, cleft lip repair and more at Amulya Clinic, East Patel Nagar.",
    og: { img: "profile", kicker: "Treatments at Amulya Clinic", title: "Plastic, cosmetic and reconstructive treatments" },
  });
}

export default async function TreatmentsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, treatments, categories] = await Promise.all([searchParams, getTreatments(), getCategories()]);
  return (
    <>
      <PageHero
        title="Treatments for the face, body, skin and reconstruction"
        intro={`Amulya Clinic offers ${treatments.length} treatments. Each page explains what the procedure involves and how consultation works; whether a procedure suits you is decided only after you meet Dr. Sobti.`}
        crumbs={[{ name: "Treatments", href: "/treatments" }]}
        siteUrl={siteUrl}
        image={art.profile}
      />
      <section className="border-t border-line py-16 lg:py-24" aria-label="All treatments">
        <div className="wrap">
          <TreatmentFinder
            initialCategory={category}
            items={treatments.map(({ slug, title, summary, categorySlug, categoryName }) => ({
              slug, title, summary, categorySlug, categoryName, image: treatmentArt(slug, categorySlug).src,
            }))}
            categories={categories}
          />
        </div>
      </section>
      <section className="bg-ink py-16 text-porcelain lg:py-20">
        <div className="wrap grid items-center gap-8 md:grid-cols-12">
          <h2 className="text-headline text-porcelain md:col-span-7">Not sure which treatment fits?</h2>
          <div className="md:col-span-5">
            <p className="text-lead text-porcelain/80">That is what the consultation is for. Tell the clinic what you would like to discuss and they will call you to arrange a time.</p>
            <Link href="/book-appointment" className="btn btn-light mt-7">Book a consultation</Link>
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
