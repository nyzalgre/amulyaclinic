"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { captureAttribution } from "./attribution";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, opts?: { props?: Record<string, string> }) => void;
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
const PLAUSIBLE_SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC ?? "https://plausible.io/js/script.js";
const CONSENT_KEY = "amulya_analytics_consent";

function loadScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.src = src;
  s.async = true;
  s.defer = true;
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  document.head.appendChild(s);
}

function startGa() {
  if (!GA_ID || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
}

/** Sends a named event to whichever analytics tools are running. No personal data is sent. */
export function track(event: string, props: Record<string, string> = {}) {
  try {
    window.plausible?.(event, { props });
    window.gtag?.("event", event, props);
  } catch {
    /* analytics must never break the page */
  }
}

/**
 * Optional analytics:
 * - Plausible (cookieless, no consent banner needed) when NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set.
 * - Google Analytics 4 only after the visitor agrees, when NEXT_PUBLIC_GA_MEASUREMENT_ID is set.
 * Also records first-touch campaign attribution for enquiries and tracks call, WhatsApp and directions taps.
 */
export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<"granted" | "denied" | "unset" | "unknown">("unknown");

  useEffect(() => {
    captureAttribution();
    if (PLAUSIBLE_DOMAIN) loadScript(PLAUSIBLE_SRC, { "data-domain": PLAUSIBLE_DOMAIN });
    if (!GA_ID) return;
    let stored: string | null = null;
    try { stored = localStorage.getItem(CONSENT_KEY); } catch { /* blocked */ }
    const value = stored === "granted" || stored === "denied" ? stored : "unset";
    // Reading a stored choice once on mount; there is no external store to subscribe to.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(value);
    if (value === "granted") startGa();
    const reopen = () => setConsent("unset");
    window.addEventListener("amulya:consent", reopen);
    return () => window.removeEventListener("amulya:consent", reopen);
  }, []);

  // Page views for GA (Plausible counts them itself)
  useEffect(() => {
    if (consent === "granted" && GA_ID) window.gtag?.("event", "page_view", { page_path: pathname });
  }, [pathname, consent]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const where = { page: window.location.pathname };
      if (href.startsWith("tel:")) track("call_click", where);
      else if (/^https:\/\/wa\.me\/\d/.test(href)) track("whatsapp_click", where);
      else if (href.includes("google.com/maps")) track("directions_click", where);
      else if (href.startsWith("/book-appointment")) track("booking_cta_click", where);
    };
    const onTrack = (e: Event) => {
      const d = (e as CustomEvent<{ event: string; props?: Record<string, string> }>).detail;
      if (d?.event) track(d.event, { page: window.location.pathname, ...(d.props ?? {}) });
    };
    document.addEventListener("click", onClick);
    window.addEventListener("amulya:track", onTrack);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("amulya:track", onTrack); };
  }, []);

  const choose = (v: "granted" | "denied") => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* blocked */ }
    setConsent(v);
    if (v === "granted") startGa();
  };

  if (!GA_ID || consent !== "unset") return null;
  return (
    <div role="region" aria-label="Visit statistics" className="fixed inset-x-3 bottom-[4.5rem] z-50 mx-auto max-w-xl rounded-[var(--radius-card)] bg-ink p-5 text-porcelain shadow-[0_30px_60px_-30px_rgb(13_42_48/0.7)] lg:bottom-6">
      <p className="text-[0.9375rem] leading-relaxed text-porcelain/85">
        May we count your visit with Google Analytics? It shows which pages help people find the clinic. No advertising cookies are used, and nothing you type is shared. <Link href="/privacy-policy" className="underline underline-offset-4">Privacy policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-light min-h-11" onClick={() => choose("granted")}>Allow statistics</button>
        <button type="button" className="btn btn-outline-light min-h-11" onClick={() => choose("denied")}>No thanks</button>
      </div>
    </div>
  );
}

/** Footer link that reopens the choice. Renders nothing when no consent-based tool is configured. */
export function ConsentSettingsLink({ className }: { className?: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("amulya:consent"))}>
      Cookie settings
    </button>
  );
}
