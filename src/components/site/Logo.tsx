import { useId } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logo-path";

/** The clinic's wordmark as inline SVG (vector redraw of the original raster logo). */
export function Logo({ tone = "brand", className, title = "Amulya Clinic" }: { tone?: "brand" | "light" | "ink"; className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  const fill = tone === "light" ? "#f4f8f8" : tone === "ink" ? "#0d2a30" : `url(#lg-${id})`;
  return (
    <svg viewBox={LOGO_VIEWBOX} role="img" aria-label={title} className={className}>
      {tone === "brand" && (
        <defs>
          <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4fc8d8" />
            <stop offset="1" stopColor="#1199ae" />
          </linearGradient>
        </defs>
      )}
      <path fill={fill} fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}
