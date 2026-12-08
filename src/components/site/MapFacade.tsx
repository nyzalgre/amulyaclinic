"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** Google Maps loads only after the visitor asks for it (no third-party requests on page load). */
export function MapFacade({ src, label, directions }: { src: string; label: string; directions: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] bg-mist sm:aspect-[16/11]">
      {open ? (
        <iframe
          src={src}
          title={`Map showing ${label}`}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          {/* A quiet street-grid drawing stands in for the map until it is requested */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 275" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <g stroke="#0d2a30" strokeOpacity=".08" strokeWidth="1" fill="none">
              {Array.from({ length: 14 }).map((_, i) => <path key={`h${i}`} d={`M0 ${12 + i * 20} L400 ${4 + i * 20}`} />)}
              {Array.from({ length: 20 }).map((_, i) => <path key={`v${i}`} d={`M${8 + i * 21} 0 L${18 + i * 21} 275`} />)}
            </g>
            <path d="M-10 210 C 90 190, 150 120, 205 138 S 330 70, 410 40" stroke="#ffffff" strokeWidth="10" fill="none" />
            <path d="M-10 210 C 90 190, 150 120, 205 138 S 330 70, 410 40" stroke="#22a9c1" strokeWidth="1.5" strokeDasharray="7 7" fill="none" />
          </svg>
          <div className="relative mx-4 rounded-[var(--radius-card)] bg-white/95 px-6 py-6 text-center shadow-[0_24px_50px_-30px_rgb(13_42_48/0.5)]">
            <MapPin className="mx-auto size-6 text-lagoon-deep" aria-hidden />
            <p className="mt-3 max-w-xs text-[0.9375rem] text-body">{label}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">Show the map</button>
              <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Directions</a>
            </div>
            <p className="mt-3 text-[0.875rem] text-muted">The map is from Google, which may set its own cookies.</p>
          </div>
        </div>
      )}
    </div>
  );
}
