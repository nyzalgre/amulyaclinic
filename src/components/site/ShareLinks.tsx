"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";

/** Share a page on WhatsApp or copy its link. No third-party scripts. */
export function ShareLinks({ url, title, className }: { url: string; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
  return (
    <div className={className}>
      <p className="text-[0.9375rem] font-semibold text-ink">Share this page</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary min-h-11 px-4 text-[0.875rem]" data-share="whatsapp">
          <MessageCircle className="size-4 text-lagoon-deep" aria-hidden /> WhatsApp
        </a>
        <button
          type="button"
          className="btn btn-secondary min-h-11 px-4 text-[0.875rem]"
          onClick={async () => {
            try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
          }}
        >
          {copied ? <Check className="size-4 text-lagoon-deep" aria-hidden /> : <Link2 className="size-4 text-lagoon-deep" aria-hidden />}
          <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
        </button>
      </div>
    </div>
  );
}
