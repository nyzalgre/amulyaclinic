"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * The consultation steps, joined by a marking line that draws itself as this section
 * scrolls through the viewport (the page's second moment). Static under reduced motion.
 */
export function ProcessSteps({ steps }: { steps: { title: string; body: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const reveal = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);

  return (
    <ol ref={ref} className="relative grid gap-12 md:grid-cols-2 md:gap-x-10 lg:grid-cols-4 lg:gap-8">
      <svg className="pointer-events-none absolute left-0 top-[1.4rem] hidden h-6 w-full lg:block" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden>
        <defs>
          <mask id="process-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="24">
            <motion.path d="M0 12 C 160 2, 330 22, 500 12 S 840 2, 1000 12" stroke="#fff" strokeWidth="14" fill="none" style={{ pathLength: reveal }} />
          </mask>
        </defs>
        <path d="M0 12 C 160 2, 330 22, 500 12 S 840 2, 1000 12" mask="url(#process-mask)" stroke="var(--color-lagoon)" strokeWidth="1.6" strokeDasharray="7 7" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      {steps.map((s, i) => (
        <li key={s.title} className="relative">
          <span className="relative z-10 grid size-12 place-items-center rounded-full border border-ink/15 bg-porcelain font-display text-[1.35rem] text-ink">
            {i + 1}
          </span>
          <h3 className="mt-7 text-title">{s.title}</h3>
          <p className="mt-3 max-w-xs text-[1rem] leading-relaxed text-body">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
