import { getContent } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "./seo";

type Legal = { title: string; bodyMd: string; draft?: boolean };

export async function LegalPage({ contentKey, path }: { contentKey: string; path: string }) {
  const doc = await getContent<Legal>(contentKey);
  return (
    <>
      <section className="bg-ivory pt-[76px]">
        <div className="container-x max-w-4xl pb-12 pt-12 lg:pt-20">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: doc.title, href: path }]} />
          <h1 className="mt-10 text-headline text-forest-950">{doc.title}</h1>
          {doc.draft && (
            <p className="mt-6 inline-block border border-bronze-500/40 bg-bronze-100 px-3 py-1.5 text-[0.8rem] font-semibold text-bronze-700">
              Draft — pending legal review
            </p>
          )}
        </div>
      </section>
      <section className="py-14 lg:py-20">
        <div className="container-x max-w-3xl">
          <div className="prose-clinic" dangerouslySetInnerHTML={{ __html: renderMarkdown(doc.bodyMd) }} />
        </div>
      </section>
    </>
  );
}
