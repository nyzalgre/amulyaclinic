"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { FaceRelief, type ReliefArea } from "./FaceRelief";

export type ExplorerArea = ReliefArea & { id: string; label: string; note: string; treatments: { slug: string; title: string }[] };

/** Home-page moment: pick an area of the face, the relief turns to it and lists the matching treatments. */
export function AreaExplorer({ areas, others }: { areas: ExplorerArea[]; others: { slug: string; name: string; count: number }[] }) {
  const [active, setActive] = useState(areas[0]?.id);
  const current = areas.find((a) => a.id === active) ?? areas[0];
  if (!current) return null;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
      <div className="order-2 lg:order-1 lg:col-span-5">
        <div role="tablist" aria-label="Areas of the face" className="flex flex-wrap gap-2">
          {areas.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              id={`area-tab-${a.id}`}
              aria-selected={a.id === current.id}
              aria-controls="area-panel"
              onClick={() => setActive(a.id)}
              onMouseEnter={() => setActive(a.id)}
              className={clsx(
                "min-h-11 rounded-full border px-4 text-[0.9375rem] font-medium transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.97]",
                a.id === current.id ? "border-ink bg-ink text-porcelain" : "border-line bg-white text-ink hover:border-ink/40",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div id="area-panel" role="tabpanel" aria-labelledby={`area-tab-${current.id}`} className="mt-8 min-h-[13.5rem]">
          <p className="max-w-md text-lead text-body">{current.note}</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {current.treatments.map((t) => (
              <li key={t.slug}>
                <Link href={`/treatments/${t.slug}`} className="group flex min-h-14 items-center justify-between gap-4 py-3 text-ink">
                  <span className="font-display text-[1.5rem] leading-tight transition-colors group-hover:text-lagoon-deep">{t.title}</span>
                  <ArrowUpRight className="size-5 shrink-0 text-lagoon-deep transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10">
          <p className="text-[0.9375rem] font-medium text-muted">Beyond the face</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/treatments?category=${o.slug}`} className="link-draw min-h-11 text-[1rem]">
                  {o.name} <span className="font-normal text-muted">{o.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="order-1 lg:order-2 lg:col-span-7">
        <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-card)] bg-mist sm:aspect-[5/4]">
          <FaceRelief area={current} className="absolute inset-0" />
        </div>
      </div>
    </div>
  );
}
