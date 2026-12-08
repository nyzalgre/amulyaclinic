import type { MetadataRoute } from "next";
import { getArticles, getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { art, treatmentArt } from "@/content/art";
import { guides } from "@/content/guides";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [treatments, articles] = await Promise.all([getTreatments(), getArticles()]);
  const staticPaths = [
    ["", 1], ["/treatments", 0.9], ["/dr-charanjeev-sobti", 0.8], ["/about", 0.7], ["/book-appointment", 0.8],
    ["/contact", 0.7], ["/guides", 0.7], ["/articles", 0.6], ["/faqs", 0.5], ["/image-credits", 0.1], ["/privacy-policy", 0.2], ["/terms-and-conditions", 0.2], ["/medical-disclaimer", 0.2],
  ] as const;
  return [
    ...staticPaths.map(([p, priority]) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority })),
    ...treatments.map((t) => ({
      url: `${siteUrl}/treatments/${t.slug}`, lastModified: t.updatedAt, changeFrequency: "monthly" as const, priority: 0.8,
      images: [`${siteUrl}${treatmentArt(t.slug, t.categorySlug).src}`],
    })),
    ...guides.map((g) => ({ url: `${siteUrl}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: "yearly" as const, priority: 0.6, images: [`${siteUrl}${art[g.art].src}`] })),
    ...articles.map((a) => ({ url: `${siteUrl}/articles/${a.slug}`, lastModified: a.updatedAt, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
