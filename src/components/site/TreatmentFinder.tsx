"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import clsx from "clsx";

type Item = { slug: string; title: string; summary: string; categorySlug: string | null; categoryName: string | null; image: string };
type Cat = { slug: string; name: string };

/**
 * Treatment index: search, category filter and a list whose rows swap the picture
 * in the sticky frame beside it.
 */
export function TreatmentFinder({ items, categories, initialCategory }: { items: Item[]; categories: Cat[]; initialCategory?: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>(initialCategory && categories.some((c) => c.slug === initialCategory) ? initialCategory : "all");
  const [hover, setHover] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter(
      (t) => (cat === "all" || t.categorySlug === cat) && (!term || `${t.title} ${t.summary} ${t.categoryName}`.toLowerCase().includes(term)),
    );
  }, [items, q, cat]);

  const current = items.find((i) => i.slug === hover) ?? filtered[0] ?? items[0];
  const images = useMemo(() => [...new Set(items.map((i) => i.image))], [items]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <label htmlFor="treatment-search" className="field-label">Search treatments</label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="treatment-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="For example, rhinoplasty"
              className="field pl-11"
              autoComplete="off"
            />
          </div>
          <div role="group" aria-label="Filter by area" className="mt-5 flex flex-wrap gap-2">
            {[{ slug: "all", name: "All areas" }, ...categories].map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={cat === c.slug}
                onClick={() => setCat(c.slug)}
                className={clsx(
                  "min-h-11 rounded-full border px-4 text-[0.9375rem] font-medium transition-[background-color,color,border-color,transform] active:scale-[0.97]",
                  cat === c.slug ? "border-ink bg-ink text-porcelain" : "border-line bg-white text-ink hover:border-ink/40",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="frame mt-8 hidden aspect-[5/4] lg:block">
            {images.map((src) => (
              <Image
                key={src}
                src={src}
                alt=""
                fill
                sizes="36vw"
                className={clsx("object-cover transition-opacity duration-500", current?.image === src ? "opacity-100" : "opacity-0")}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <p className="mb-3 text-[0.9375rem] text-muted" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "treatment" : "treatments"}
        </p>
        <ul className="border-t border-line">
          {filtered.map((t) => (
            <li key={t.slug} onMouseEnter={() => setHover(t.slug)} className="border-b border-line">
              <Link
                href={`/treatments/${t.slug}`}
                onFocus={() => setHover(t.slug)}
                className="group grid grid-cols-[1fr_auto] items-start gap-4 py-6"
              >
                <span>
                  <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-display text-[1.75rem] leading-tight text-ink transition-colors group-hover:text-lagoon-deep sm:text-[2rem]">{t.title}</span>
                    <span className="text-[0.9375rem] text-muted">{t.categoryName}</span>
                  </span>
                  <span className="mt-2 block max-w-xl text-[1rem] leading-relaxed text-body">{t.summary}</span>
                </span>
                <ArrowUpRight className="mt-2 size-5 text-lagoon-deep transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {filtered.length === 0 && (
          <p className="py-10 text-body">
            No treatments match &ldquo;{q}&rdquo;. Try another word, or <Link href="/contact" className="link-draw">ask the clinic</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
