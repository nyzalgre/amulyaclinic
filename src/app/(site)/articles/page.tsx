import Link from "next/link";
import { getArticles } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/site/PageHero";
import { ContourArt } from "@/components/site/art";
import { Reveal } from "@/components/site/motion";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/articles",
    title: "Articles",
    description: "Educational articles from Amulya Clinic about plastic, reconstructive and aesthetic procedures, reviewed by Dr. Charanjeev Sobti.",
  });
}

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function ArticlesPage() {
  const articles = await getArticles();
  const [lead, ...rest] = articles;
  return (
    <>
      <PageHero
        eyebrow="Articles"
        title="Notes from the clinic"
        italic={["clinic"]}
        intro="Educational writing about procedures and recovery. Articles are general information, not medical advice — your consultation is where individual questions are answered."
        crumbs={[{ name: "Articles", href: "/articles" }]}
        siteUrl={siteUrl}
      />
      <section className="py-20 lg:py-28">
        <div className="container-x">
          {!lead ? (
            <div className="mx-auto max-w-xl py-10 text-center">
              <p className="font-serif text-[2rem] leading-tight text-forest-950">New articles are on their way.</p>
              <p className="mt-4 text-ink-soft">Articles are published here once they have been clinically reviewed. In the meantime, explore the treatments or send the clinic a question.</p>
              <div className="mt-8 flex justify-center gap-4">
                <Link href="/treatments" className="btn btn-primary">Explore treatments</Link>
                <Link href="/contact" className="btn btn-ghost">Contact the clinic</Link>
              </div>
            </div>
          ) : (
            <>
              <Reveal>
                <Link href={`/articles/${lead.slug}`} className="group grid gap-10 border-y border-line py-10 lg:grid-cols-12">
                  <div className="relative aspect-[16/10] overflow-hidden bg-forest-950 lg:col-span-6">
                    <ContourArt seed={lead.slug} tone="dark" className="h-full w-full transition-transform duration-[1.2s] ease-(--ease-editorial) group-hover:scale-105" />
                  </div>
                  <div className="lg:col-span-5 lg:col-start-8 lg:self-center">
                    <time dateTime={lead.publishedAt} className="text-[0.8rem] text-muted">{fmt(lead.publishedAt)}</time>
                    <h2 className="mt-4 text-title text-forest-950 group-hover:underline group-hover:decoration-bronze-500 group-hover:underline-offset-8">{lead.title}</h2>
                    <p className="mt-5 leading-relaxed text-ink-soft">{lead.excerpt}</p>
                    <p className="mt-6 text-sm font-semibold text-forest-900">Read article →</p>
                  </div>
                </Link>
              </Reveal>
              <ul className="mt-14 grid gap-12 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a, i) => (
                  <Reveal as="li" key={a.slug} delay={i * 0.06}>
                    <Link href={`/articles/${a.slug}`} className="group block">
                      <div className="relative aspect-[16/10] overflow-hidden bg-forest-950">
                        <ContourArt seed={a.slug} tone="dark" className="h-full w-full transition-transform duration-[1.2s] group-hover:scale-105" />
                      </div>
                      <time dateTime={a.publishedAt} className="mt-5 block text-[0.8rem] text-muted">{fmt(a.publishedAt)}</time>
                      <h2 className="mt-2 text-[1.65rem] leading-tight text-forest-950">{a.title}</h2>
                      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{a.excerpt}</p>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
