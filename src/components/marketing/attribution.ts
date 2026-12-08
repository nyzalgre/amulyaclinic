/**
 * Campaign attribution kept for the length of a browser session (sessionStorage, no cookies).
 * The first landing is kept unless a later visit in the same session arrives with campaign
 * parameters, which then take over (so a click on an ad or QR code is credited). Only campaign parameters, the referring site and the landing path are stored —
 * never anything typed by the visitor.
 */
const KEY = "amulya_attr";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;

export function captureAttribution() {
  try {
    const url = new URL(window.location.href);
    const out: Record<string, string> = {};
    for (const p of PARAMS) {
      const v = url.searchParams.get(p);
      if (v) out[p] = v.slice(0, 100);
    }
    const hasCampaign = Object.keys(out).length > 0;
    if (sessionStorage.getItem(KEY) && !hasCampaign) return;
    if (document.referrer) {
      const r = new URL(document.referrer);
      if (r.origin !== url.origin) out.referrer = `${r.hostname}${r.pathname}`.slice(0, 200);
    }
    out.landing = url.pathname.slice(0, 200);
    sessionStorage.setItem(KEY, JSON.stringify(out));
  } catch {
    /* storage blocked: attribution is optional */
  }
}

export function readAttribution(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
