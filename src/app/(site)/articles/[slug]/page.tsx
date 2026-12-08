import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { RevealWords } from "@/components/site/motion";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArticle((await params).slug);
  if (!a) return { title: "Article not found" };
  return pageMetadata({ path: `/articles/${a.slug}`, title: a.seoTitle || a.title, description: a.seoDescription || a.excerpt, type: "article", image: a.coverUrl });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [a, treatments] = await Promise.all([getArticle(slug), getTreatments()]);
  if (!a) notFound();
  const related = treatments.filter((t) => a.relatedTreatmentSlugs.includes(t.slug));
  const date = new Date(a.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article>
      <header className="grain bg-ivory pt-[76px]">
        <div className="container-x max-w-4xl pb-14 pt-12 lg:pt-20">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: "Articles", href: "/articles" }, { name: a.title, href: `/articles/${a.slug}` }]} />
          <h1 className="mt-10 text-headline text-forest-950"><RevealWords text={a.title} /></h1>
          <p className="mt-8 text-[0.9rem] text-muted">
            By {a.authorName} · <time dateTime={a.publishedAt}>{date}</time>
          </p>
        </div>
      </header>
      <div className="container-x grid max-w-6xl gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <div className="prose-clinic lg:col-span-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(a.bodyMd) }} />
        <aside className="space-y-8 lg:col-span-4">
          <div className="border border-line bg-ivory p-6 text-[0.88rem] leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">General information only</p>
            <p className="mt-2">This article is not medical advice. Suitability for any procedure is assessed only during a consultation. <Link className="underline" href="/medical-disclaimer">Medical disclaimer</Link>.</p>
          </div>
          {related.length > 0 && (
            <div>
              <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-muted uppercase">Related treatments</p>
              <ul className="mt-3 space-y-2">
                {related.map((t) => <li key={t.slug}><Link href={`/treatments/${t.slug}`} className="font-serif text-xl text-forest-900 hover:underline">{t.title}</Link></li>)}
              </ul>
            </div>
          )}
          <Link href="/book-appointment" className="btn btn-primary w-full">Request a consultation</Link>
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
