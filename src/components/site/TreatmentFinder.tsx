"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Search } from "lucide-react";
import clsx from "clsx";
import { ContourArt } from "./art";

type Item = { slug: string; title: string; summary: string; categorySlug: string | null; categoryName: string | null };
type Cat = { slug: string; name: string };

/**
 * Treatment discovery: search + category filter + an interactive index list.
 * Hovering a row moves a soft spotlight and reveals that treatment's motif.
 */
export function TreatmentFinder({
  items, categories, initialCategory, variant = "full",
}: { items: Item[]; categories: Cat[]; initialCategory?: string; variant?: "full" | "compact" }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>(initialCategory && categories.some((c) => c.slug === initialCategory) ? initialCategory : "all");
  const [hover, setHover] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter(
      (t) => (cat === "all" || t.categorySlug === cat) && (!term || `${t.title} ${t.summary} ${t.categoryName}`.toLowerCase().includes(term)),
    );
  }, [items, q, cat]);

  const shown = variant === "compact" ? filtered.slice(0, 8) : filtered;
  const preview = hover ?? shown[0]?.slug ?? "amulya";

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <label htmlFor="treatment-search" className="sr-only">Search treatments</label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="treatment-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search, e.g. rhinoplasty"
            className="field pl-7"
            autoComplete="off"
          />
        </div>
        <div role="group" aria-label="Filter by category" className="mt-6 flex flex-wrap gap-2">
          {[{ slug: "all", name: "All" }, ...categories].map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={cat === c.slug}
              onClick={() => setCat(c.slug)}
              className={clsx(
                "rounded-full border px-4 py-2 text-[0.82rem] font-medium transition-colors",
                cat === c.slug ? "border-forest-900 bg-forest-900 text-ivory" : "border-forest-900/20 text-ink-soft hover:border-forest-900",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden bg-forest-950 lg:block">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={preview}
              initial={reduce ? false : { opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <ContourArt seed={preview} tone="dark" className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
          <p className="absolute bottom-6 left-6 right-6 font-serif text-[1.9rem] leading-tight text-ivory">
            {items.find((i) => i.slug === preview)?.title ?? "Find a treatment"}
          </p>
        </div>
      </div>

      <div className="lg:col-span-8">
        <p className="mb-4 text-[0.8rem] text-muted" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "treatment" : "treatments"}
        </p>
        <ul className="border-t border-line">
          {shown.map((t, i) => (
            <li key={t.slug} onMouseEnter={() => setHover(t.slug)} onFocus={() => setHover(t.slug)} className="group relative border-b border-line">
              <Link href={`/treatments/${t.slug}`} className="relative z-10 grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-6 sm:grid-cols-[3.5rem_1fr_10rem_auto]">
                <span className="font-serif text-lg text-bronze-700 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-serif text-[1.65rem] leading-tight text-forest-950 transition-transform duration-500 ease-(--ease-editorial) group-hover:translate-x-2 sm:text-[2rem]">
                    {t.title}
                  </span>
                  <span className="mt-1.5 block max-w-xl text-[0.92rem] leading-relaxed text-muted">{t.summary}</span>
                </span>
                <span className="hidden text-[0.78rem] font-semibold tracking-[0.14em] text-muted uppercase sm:block">{t.categoryName}</span>
                <ArrowUpRight className="size-5 text-forest-900 opacity-40 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100" aria-hidden />
              </Link>
              {hover === t.slug && !reduce && (
                <motion.span layoutId="finder-spot" className="absolute inset-0 -mx-4 bg-sand/60" transition={{ type: "spring", stiffness: 300, damping: 34 }} />
              )}
            </li>
          ))}
        </ul>
        {shown.length === 0 && (
          <p className="py-10 text-muted">
            No treatments match “{q}”. Try another term, or <Link href="/contact" className="link-underline">ask the clinic</Link>.
          </p>
        )}
        {variant === "compact" && filtered.length > shown.length && (
          <Link href="/treatments" className="link-underline mt-8 text-sm">
            See all {filtered.length} treatments <ArrowUpRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
