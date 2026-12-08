import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getArticles } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { art } from "@/content/art";
import { guides } from "@/content/guides";
import { PageHero } from "@/components/site/PageHero";
import { JsonLd } from "@/components/site/seo";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/guides",
    title: "Patient Guides: Preparing for Plastic Surgery in India",
    description: "Free guides on checking a plastic surgeon's qualifications in India, preparing for your consultation and the questions to ask before cosmetic surgery.",
    og: { img: "tools", kicker: "Patient guides", title: "Read before your consultation" },
  });
}

export default async function GuidesPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHero
        title="Read before your consultation"
        intro="Plain-language guides for anyone researching plastic or cosmetic surgery: how to check a surgeon, what to bring, and what to ask. Free to read, print and share."
        crumbs={[{ name: "Patient guides", href: "/guides" }]}
        siteUrl={siteUrl}
        image={art.tools}
      />
      <section className="border-t border-line py-16 lg:py-24" aria-label="Guides">
        <div className="wrap">
          <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="group lift block">
                  <div className="frame aspect-[4/5]"><Image src={art[g.art].src} alt="" fill sizes="(min-width:768px) 30vw, 92vw" className="object-cover" /></div>
                  <p className="mt-5 text-[0.9375rem] text-muted">{g.readingMinutes} min read{g.printable ? ", printable" : ""}</p>
                  <h2 className="mt-1 text-title transition-colors group-hover:text-lagoon-deep">{g.title}</h2>
                  <p className="mt-3 text-[1rem] leading-relaxed text-body">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {articles.length > 0 && (
        <section className="bg-white py-16 lg:py-24" aria-labelledby="articles-title">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="articles-title" className="text-headline">Articles</h2>
              <Link href="/articles" className="link-draw">All articles <ArrowUpRight className="size-4" aria-hidden /></Link>
            </div>
            <ul className="mt-10 border-t border-line">
              {articles.slice(0, 6).map((a) => (
                <li key={a.slug} className="border-b border-line">
                  <Link href={`/articles/${a.slug}`} className="group flex min-h-16 items-center justify-between gap-6 py-5">
                    <span className="font-display text-[1.5rem] leading-snug text-ink transition-colors group-hover:text-lagoon-deep">{a.title}</span>
                    <ArrowUpRight className="size-5 shrink-0 text-lagoon-deep" aria-hidden />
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
          "@type": "CollectionPage",
          name: "Patient guides",
          url: `${siteUrl}/guides`,
          hasPart: guides.map((g) => ({ "@type": "Article", headline: g.title, url: `${siteUrl}/guides/${g.slug}` })),
        }}
      />
    </>
  );
}
