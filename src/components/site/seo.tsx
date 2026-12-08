import Link from "next/link";

/** Renders JSON-LD safely (escapes "<" so content cannot break out of the script tag). */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Breadcrumbs({ items, siteUrl, tone = "dark" }: { items: { name: string; href: string }[]; siteUrl: string; tone?: "dark" | "light" }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-[0.875rem] ${tone === "light" ? "text-porcelain/60" : "text-muted"}`}>
        <ol className="flex flex-wrap items-center gap-2">
          {all.map((b, i) => (
            <li key={b.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? (
                <span aria-current="page" className={tone === "light" ? "text-porcelain" : "text-ink"}>{b.name}</span>
              ) : (
                <Link href={b.href} className="hover:underline">{b.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, item: `${siteUrl}${b.href === "/" ? "" : b.href}` })),
        }}
      />
    </>
  );
}
