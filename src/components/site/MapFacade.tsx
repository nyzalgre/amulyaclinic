"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** Google Maps loads only after the visitor asks for it (no third-party requests on page load). */
export function MapFacade({ src, label, directions }: { src: string; label: string; directions: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-forest-100 sm:aspect-[16/10]">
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
          <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden>
            {Array.from({ length: 18 }).map((_, i) => (
              <path key={i} d={`M0 ${i * 16} Q 200 ${i * 16 + (i % 2 ? 22 : -18)} 400 ${i * 16 + 6}`} stroke="#1f5047" strokeOpacity=".12" fill="none" />
            ))}
            <path d="M40 210 L170 120 L250 150 L370 40" stroke="#a8794a" strokeOpacity=".5" strokeWidth="2" fill="none" />
          </svg>
          <div className="relative text-center">
            <MapPin className="mx-auto size-7 text-forest-900" aria-hidden />
            <p className="mt-3 max-w-xs px-4 text-sm text-ink-soft">{label}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setOpen(true)} className="btn btn-primary py-2.5 text-sm">Show map</button>
              <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-ghost py-2.5 text-sm">Directions</a>
            </div>
            <p className="mt-3 text-[0.72rem] text-muted">Loads Google Maps, which may set its own cookies.</p>
          </div>
        </div>
      )}
    </div>
  );
}
