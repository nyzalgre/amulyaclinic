"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download } from "lucide-react";
import { btn, inputCls } from "./ui";

const PRESETS = [
  { id: "gbp", label: "Google Business Profile (website button)", source: "google_business", medium: "organic" },
  { id: "ig-bio", label: "Instagram bio link", source: "instagram", medium: "social" },
  { id: "ig-story", label: "Instagram story or post", source: "instagram", medium: "social" },
  { id: "fb", label: "Facebook post", source: "facebook", medium: "social" },
  { id: "wa", label: "WhatsApp broadcast or status", source: "whatsapp", medium: "social" },
  { id: "yt", label: "YouTube description", source: "youtube", medium: "social" },
  { id: "gads", label: "Google Ads", source: "google", medium: "cpc" },
  { id: "meta-ads", label: "Instagram or Facebook ad", source: "meta", medium: "paid_social" },
  { id: "print", label: "Printed QR (poster, card, leaflet)", source: "print", medium: "qr" },
  { id: "email", label: "Email newsletter", source: "newsletter", medium: "email" },
];

const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60);

export function CampaignLinkBuilder({ siteUrl, pages }: { siteUrl: string; pages: { path: string; label: string }[] }) {
  const [page, setPage] = useState(pages[0]?.path ?? "/");
  const [preset, setPreset] = useState(PRESETS[0].id);
  const [campaign, setCampaign] = useState("");
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState("");

  const url = useMemo(() => {
    const p = PRESETS.find((x) => x.id === preset)!;
    const params = new URLSearchParams({ utm_source: p.source, utm_medium: p.medium });
    if (campaign.trim()) params.set("utm_campaign", slug(campaign));
    return `${siteUrl}${page}?${params.toString()}`;
  }, [siteUrl, page, preset, campaign]);

  useEffect(() => {
    let live = true;
    QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#0d2a30", light: "#ffffff" }, errorCorrectionLevel: "M" })
      .then((svg) => { if (live) setQr(svg); })
      .catch(() => {});
    return () => { live = false; };
  }, [url]);

  const downloadQr = async () => {
    const png = await QRCode.toDataURL(url, { width: 1200, margin: 2, color: { dark: "#0d2a30", light: "#ffffff" } });
    const a = document.createElement("a");
    a.href = png;
    a.download = `amulya-qr-${slug(campaign || preset)}.png`;
    a.click();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-5 rounded-lg border border-line bg-white p-6">
        <div>
          <label htmlFor="cl-page" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Page to link to</label>
          <select id="cl-page" value={page} onChange={(e) => setPage(e.target.value)} className={inputCls}>
            {pages.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cl-where" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Where the link will be shared</label>
          <select id="cl-where" value={preset} onChange={(e) => setPreset(e.target.value)} className={inputCls}>
            {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="cl-campaign" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Campaign name (optional)</label>
          <input id="cl-campaign" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="e.g. rhinoplasty reel january" className={inputCls} maxLength={60} />
          <p className="mt-1.5 text-[0.78rem] text-muted">Use the same name across posts in one campaign so they add up together.</p>
        </div>
        <div>
          <p className="mb-1.5 text-[0.8rem] font-semibold text-ink-soft">Your link</p>
          <p className="rounded-md border border-line bg-ivory p-3 font-mono text-[0.8rem] break-all">{url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={btn.primary}
              onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* blocked */ } }}
            >
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copied ? "Copied" : "Copy link"}
            </button>
            <button type="button" className={btn.secondary} onClick={downloadQr}><Download className="size-4" aria-hidden /> Download QR code</button>
          </div>
        </div>
      </div>
      <div className="rounded-lg border border-line bg-white p-6">
        <p className="text-[0.8rem] font-semibold text-ink-soft">QR code preview</p>
        <div className="mx-auto mt-4 max-w-[280px]" aria-label="QR code for the link above" role="img" dangerouslySetInnerHTML={{ __html: qr }} />
        <p className="mt-4 text-[0.78rem] leading-relaxed text-muted">
          Print it at least 2.5 cm wide. Keep campaign posts within the NMC advertising rules: no discounts, guarantees, before-and-after photos or testimonials.
        </p>
      </div>
    </div>
  );
}
