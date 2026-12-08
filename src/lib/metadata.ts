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
}): Promise<Metadata> {
  const o = await getSeoOverride(opts.path);
  const title = o?.title || opts.title;
  const description = o?.description || opts.description;
  const image = o?.ogImageUrl || opts.image || "/og-default.jpg";
  return {
    title: opts.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `${siteUrl}${opts.path === "/" ? "" : opts.path}` },
    robots: o?.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: `${siteUrl}${opts.path}`, type: opts.type ?? "website", images: [{ url: image }] },
    twitter: { title, description, images: [image] },
  };
}
