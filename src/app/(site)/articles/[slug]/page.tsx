import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { EnterWords } from "@/components/site/enter";
import { ShareLinks } from "@/components/site/ShareLinks";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) return { title: "Article not found" };
  return pageMetadata({
    path: `/articles/${a.slug}`, title: a.seoTitle || a.title, description: a.seoDescription || a.excerpt, type: "article", image: a.coverUrl,
    og: { img: "eyes", kicker: "Article", title: a.title },
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [a, treatments] = await Promise.all([getArticle(slug), getTreatments()]);
  if (!a) notFound();
  const related = treatments.filter((t) => a.relatedTreatmentSlugs.includes(t.slug));
  const date = new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article>
      <header className="pt-[76px]">
        <div className="wrap pb-12 pt-12 lg:pt-20">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: "Articles", href: "/articles" }, { name: a.title, href: `/articles/${a.slug}` }]} />
          <h1 className="mt-10 max-w-4xl text-headline"><EnterWords text={a.title} /></h1>
          <p className="mt-6 text-[0.9375rem] text-muted">By {a.authorName}, <time dateTime={a.publishedAt}>{date}</time></p>
        </div>
      </header>
      <div className="wrap grid gap-12 border-t border-line py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="prose-clinic lg:col-span-7" dangerouslySetInnerHTML={{ __html: renderMarkdown(a.bodyMd) }} />
        <aside className="space-y-8 lg:col-span-4 lg:col-start-9">
          <div className="rounded-[var(--radius-card)] bg-white p-6 text-[0.9375rem] leading-relaxed text-body">
            <p className="font-semibold text-ink">General information only</p>
            <p className="mt-2">This article is not medical advice. Suitability for any procedure is assessed only during a consultation. <Link className="underline underline-offset-4" href="/medical-disclaimer">Medical disclaimer</Link></p>
          </div>
          {related.length > 0 && (
            <div>
              <p className="text-[0.9375rem] font-semibold text-ink">Related treatments</p>
              <ul className="mt-3 border-t border-line">
                {related.map((t) => <li key={t.slug} className="border-b border-line"><Link href={`/treatments/${t.slug}`} className="flex min-h-12 items-center font-display text-[1.25rem] text-ink hover:text-lagoon-deep">{t.title}</Link></li>)}
              </ul>
            </div>
          )}
          <Link href="/book-appointment" className="btn btn-primary w-full">Book a consultation</Link>
          <ShareLinks url={`${siteUrl}/articles/${a.slug}`} title={a.title} />
        </aside>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.excerpt,
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          author: { "@type": "Person", name: a.authorName, url: `${siteUrl}/dr-charanjeev-sobti` },
          publisher: { "@id": `${siteUrl}/#clinic` },
          mainEntityOfPage: `${siteUrl}/articles/${a.slug}`,
        }}
      />
    </article>
  );
}
