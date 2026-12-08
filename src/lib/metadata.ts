import "server-only";
import type { Metadata } from "next";
import { getSeoOverride } from "./data/public";
import { siteUrl } from "./env";

/** Per-page metadata with admin-editable overrides (Admin → SEO). */
export async function pageMetadata(opts: {
  path: string;
  title: string;
  description: string;
  image?: string | null;
  type?: "website" | "article";
  absoluteTitle?: boolean;
  /** Generated share image: picture key from assets/og and an optional short line above the title */
  og?: { img?: string; kicker?: string; title?: string };
}): Promise<Metadata> {
  const o = await getSeoOverride(opts.path);
  const title = o?.title || opts.title;
  const description = o?.description || opts.description;
  const generated = `/og?${new URLSearchParams({
    title: opts.og?.title ?? title.replace(/\s*\|.*$/, ""),
    img: opts.og?.img ?? "doctor",
    ...(opts.og?.kicker ? { kicker: opts.og.kicker } : {}),
  }).toString()}`;
  const image = o?.ogImageUrl || opts.image || generated;
  return {
    title: opts.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `${siteUrl}${opts.path === "/" ? "" : opts.path}` },
    robots: o?.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: `${siteUrl}${opts.path}`, type: opts.type ?? "website", siteName: "Amulya Clinic", locale: "en_IN", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { title, description, images: [image] },
  };
}
