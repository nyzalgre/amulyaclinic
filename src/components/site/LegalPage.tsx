import { getContent } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "./seo";

type Legal = { title: string; bodyMd: string; draft?: boolean };

export async function LegalPage({ contentKey, path }: { contentKey: string; path: string }) {
  const doc = await getContent<Legal>(contentKey);
  return (
    <>
      <section className="pt-[76px]">
        <div className="wrap pb-12 pt-12 lg:pt-20">
          <Breadcrumbs siteUrl={siteUrl} items={[{ name: doc.title, href: path }]} />
          <h1 className="mt-10 text-headline">{doc.title}</h1>
          {doc.draft && (
            <p className="mt-6 inline-block rounded-[4px] bg-lagoon-wash px-3 py-1.5 text-[0.875rem] font-semibold text-lagoon-deep">Draft, pending legal review</p>
          )}
        </div>
      </section>
      <section className="border-t border-line py-14 lg:py-20">
        <div className="wrap">
          <div className="prose-clinic" dangerouslySetInnerHTML={{ __html: renderMarkdown(doc.bodyMd) }} />
        </div>
      </section>
    </>
  );
}
