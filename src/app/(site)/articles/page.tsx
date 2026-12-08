import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { art } from "@/content/art";
import { guides } from "@/content/guides";
import { PageHero } from "@/components/site/PageHero";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/articles",
    title: "Articles",
    description: "Educational articles from Amulya Clinic about plastic, reconstructive and aesthetic procedures, reviewed by Dr. Charanjeev Sobti.",
    og: { img: "eyes", kicker: "Articles", title: "Notes from Amulya Clinic" },
  });
}

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const pics = [art.eyes, art.profile, art.hair, art.silk, art.body, art.face];

export default async function ArticlesPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHero
        title="Notes from the clinic"
        intro="Writing about procedures and recovery, published after Dr. Sobti has reviewed it. Articles are general information; your consultation is where individual questions are answered."
        crumbs={[{ name: "Articles", href: "/articles" }]}
        siteUrl={siteUrl}
      />
      <section className="border-t border-line py-16 lg:py-24">
        <div className="wrap">
          {articles.length === 0 ? (
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-6">
                <h2 className="text-headline">New articles are on their way</h2>
                <p className="mt-5 max-w-lg text-lead text-body">Articles appear here once they have been clinically reviewed. Until then, our patient guides cover what to ask and how to prepare.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/guides" className="btn btn-primary">Read the patient guides</Link>
                  <Link href="/treatments" className="btn btn-secondary">Explore treatments</Link>
                </div>
              </div>
              <ul className="grid gap-4 lg:col-span-6">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/guides/${g.slug}`} className="group lift flex items-center gap-5 rounded-[var(--radius-card)] bg-white p-4">
                      <div className="frame aspect-square w-24 shrink-0"><Image src={art[g.art].src} alt="" fill sizes="96px" className="object-cover" /></div>
                      <span className="font-display text-[1.25rem] leading-snug text-ink transition-colors group-hover:text-lagoon-deep">{g.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((a, i) => {
                const pic = pics[i % pics.length];
                return (
                  <li key={a.slug}>
                    <Link href={`/articles/${a.slug}`} className="group lift block">
                      <div className="frame aspect-[4/3]">
                        <Image src={a.coverUrl ?? pic.src} alt={a.coverAlt ?? ""} fill sizes="(min-width:1024px) 30vw, 92vw" className="object-cover" />
                      </div>
                      <time dateTime={a.publishedAt} className="mt-5 block text-[0.9375rem] text-muted">{fmt(a.publishedAt)}</time>
                      <h2 className="mt-1 text-title transition-colors group-hover:text-lagoon-deep">{a.title}</h2>
                      <p className="mt-3 text-[1rem] leading-relaxed text-body">{a.excerpt}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
