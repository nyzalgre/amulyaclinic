import { useId } from "react";

/**
 * The surgeon's marking line: a dashed aqua curve that draws itself on load.
 * A solid stroke animates inside a mask so the visible line keeps its dashes.
 */
export function MarkingLine({ d, viewBox, className, delay = 0.7, width = 1.6 }: { d: string; viewBox: string; className?: string; delay?: number; width?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={viewBox} className={className} aria-hidden fill="none" preserveAspectRatio="none">
      <defs>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse">
          <path d={d} stroke="#fff" strokeWidth={width * 6} fill="none" pathLength={1} className="mark-reveal" style={{ animationDelay: `${delay}s` }} />
        </mask>
      </defs>
      <path d={d} mask={`url(#m-${id})`} stroke="var(--color-lagoon)" strokeWidth={width} strokeDasharray="7 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
