import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/markdown";
import { guideJsonLd } from "@/lib/structured-data";
import { art } from "@/content/art";
import { guideBySlug, guides } from "@/content/guides";
import { Breadcrumbs, JsonLd } from "@/components/site/seo";
import { EnterWords } from "@/components/site/enter";
import { ShareLinks } from "@/components/site/ShareLinks";
import { PrintButton } from "@/components/site/PrintButton";

export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) return { title: "Guide not found" };
  return pageMetadata({ path: `/guides/${g.slug}`, title: g.title, description: g.description, type: "article", og: { img: g.art, kicker: "Patient guide", title: g.title } });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const pic = art[g.art];
  const others = guides.filter((x) => x.slug !== g.slug);
  const updated = new Date(g.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article>
      <header className="pt-[76px]">
        <div className="wrap grid items-end gap-10 pb-12 pt-12 lg:grid-cols-12 lg:gap-8 lg:pt-16">
          <div className="lg:col-span-7">
            <Breadcrumbs siteUrl={siteUrl} items={[{ name: "Patient guides", href: "/guides" }, { name: g.title, href: `/guides/${g.slug}` }]} />
            <h1 className="mt-10 text-headline"><EnterWords text={g.title} /></h1>
            <p className="mt-6 max-w-xl text-lead text-body">{g.description}</p>
            <p className="mt-5 text-[0.9375rem] text-muted">Amulya Clinic, updated {updated}, {g.readingMinutes} min read</p>
          </div>
          <div className="no-print lg:col-span-5">
            <div className="frame enter-wipe aspect-[4/3]"><Image src={pic.src} alt={pic.alt} fill priority sizes="(min-width:1024px) 36vw, 92vw" className="object-cover" /></div>
          </div>
        </div>
      </header>
      <div className="wrap grid gap-12 border-t border-line py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className={`prose-clinic guide-body lg:col-span-7 ${g.printable ? "checklist" : ""}`} dangerouslySetInnerHTML={{ __html: renderMarkdown(g.bodyMd) }} />
        <aside className="no-print space-y-8 lg:col-span-4 lg:col-start-9">
          <div className="space-y-3 lg:sticky lg:top-28">
            {g.printable && <PrintButton />}
            <ShareLinks url={`${siteUrl}/guides/${g.slug}`} title={g.title} />
            <div className="rounded-[var(--radius-card)] bg-ink p-6 text-porcelain">
              <p className="font-display text-[1.5rem] leading-tight">Ready to talk it through?</p>
              <p className="mt-2 text-[0.9375rem] text-porcelain/75">The clinic will call you to arrange a consultation with Dr. Sobti.</p>
              <Link href="/book-appointment" className="btn btn-light mt-5 w-full">Book a consultation</Link>
            </div>
            <div className="pt-4">
              <p className="text-[0.9375rem] font-semibold text-ink">More guides</p>
              <ul className="mt-3 border-t border-line">
                {others.map((o) => (
                  <li key={o.slug} className="border-b border-line">
                    <Link href={`/guides/${o.slug}`} className="flex min-h-12 items-center justify-between gap-3 py-2 text-[1rem] text-body hover:text-lagoon-deep">
                      {o.title} <ArrowUpRight className="size-4 shrink-0 text-lagoon-deep" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
      <JsonLd data={guideJsonLd(g, siteUrl)} />
    </article>
  );
}
