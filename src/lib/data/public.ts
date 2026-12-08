import "server-only";
import { unstable_cache } from "next/cache";
import { asAnon } from "@/lib/db";
import { hasDatabase } from "@/lib/env";
import * as seed from "./seed-fallback";
import type { Category, PublicArticle, PublicClinic, PublicDoctor, PublicTreatment, SeoOverride } from "./types";

/**
 * Public, cacheable reads. All queries run as the `anon` role against curated views,
 * so only published + verified content can ever be returned. When no database is
 * configured (e.g. a design preview build), the typed seed content is used with the
 * same masking rules.
 */
export const TAGS = {
  treatments: "treatments",
  articles: "articles",
  clinic: "clinic",
  doctor: "doctor",
  content: "site-content",
  seo: "seo",
} as const;

const REVALIDATE = 3600;

const mapTreatment = (r: Record<string, unknown>): PublicTreatment => ({
  slug: r.slug as string,
  title: r.title as string,
  summary: r.summary as string,
  consultation: r.consultation as string,
  categorySlug: (r.category_slug as string) ?? null,
  categoryName: (r.category_name as string) ?? null,
  sortOrder: r.sort_order as number,
  updatedAt: new Date(r.updated_at as string).toISOString(),
  seoTitle: (r.seo_title as string) ?? null,
  seoDescription: (r.seo_description as string) ?? null,
  coverUrl: (r.cover_url as string) ?? null,
  coverAlt: (r.cover_alt as string) ?? null,
  clinicallyApproved: Boolean(r.clinically_approved),
  intro: (r.intro as string) ?? null,
  involves: (r.involves as string) ?? null,
  suitability: (r.suitability as string) ?? null,
  procedureOverview: (r.procedure_overview as string) ?? null,
  benefits: (r.benefits as string) ?? null,
  risks: (r.risks as string) ?? null,
  recovery: (r.recovery as string) ?? null,
  faqs: (r.faqs as PublicTreatment["faqs"]) ?? [],
});

const mapArticle = (r: Record<string, unknown>): PublicArticle => ({
  slug: r.slug as string,
  title: r.title as string,
  excerpt: r.excerpt as string,
  bodyMd: r.body_md as string,
  authorName: r.author_name as string,
  relatedTreatmentSlugs: (r.related_treatment_slugs as string[]) ?? [],
  publishedAt: new Date(r.published_at as string).toISOString(),
  updatedAt: new Date(r.updated_at as string).toISOString(),
  seoTitle: (r.seo_title as string) ?? null,
  seoDescription: (r.seo_description as string) ?? null,
  coverUrl: (r.cover_url as string) ?? null,
  coverAlt: (r.cover_alt as string) ?? null,
});

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    if (!hasDatabase) return seed.categories();
    return asAnon(async (db) =>
      (await db.query("select slug, name, description, sort_order from public.treatment_categories order by sort_order")).map((r) => ({
        slug: r.slug, name: r.name, description: r.description, sortOrder: r.sort_order,
      })),
    );
  },
  ["categories"],
  { tags: [TAGS.treatments], revalidate: REVALIDATE },
);

export const getTreatments = unstable_cache(
  async (): Promise<PublicTreatment[]> => {
    if (!hasDatabase) return seed.treatments();
    return asAnon(async (db) =>
      (await db.query("select * from public.public_treatments order by sort_order, title")).map(mapTreatment),
    );
  },
  ["public-treatments"],
  { tags: [TAGS.treatments], revalidate: REVALIDATE },
);

export async function getTreatment(slug: string) {
  return (await getTreatments()).find((t) => t.slug === slug) ?? null;
}

export const getArticles = unstable_cache(
  async (): Promise<PublicArticle[]> => {
    if (!hasDatabase) return seed.articles();
    return asAnon(async (db) =>
      (await db.query("select * from public.public_articles order by published_at desc")).map(mapArticle),
    );
  },
  ["public-articles"],
  { tags: [TAGS.articles], revalidate: REVALIDATE },
);

export async function getArticle(slug: string) {
  return (await getArticles()).find((a) => a.slug === slug) ?? null;
}

export const getClinic = unstable_cache(
  async (): Promise<PublicClinic> => {
    if (!hasDatabase) return seed.clinic();
    const r = await asAnon((db) => db.one("select * from public.public_clinic_settings"));
    if (!r) return seed.clinic();
    return {
      clinicName: r.clinic_name, tagline: r.tagline, phoneDisplay: r.phone_display, phoneE164: r.phone_e164,
      whatsappNumber: r.whatsapp_number, whatsappGreeting: r.whatsapp_greeting, email: r.email,
      addressLine1: r.address_line1, addressLine2: r.address_line2, locality: r.locality, city: r.city,
      state: r.state, postalCode: r.postal_code, country: r.country, mapsUrl: r.maps_url,
      openingHours: r.opening_hours, socialLinks: r.social_links ?? [],
    };
  },
  ["public-clinic"],
  { tags: [TAGS.clinic], revalidate: REVALIDATE },
);

export const getDoctor = unstable_cache(
  async (): Promise<PublicDoctor> => {
    if (!hasDatabase) return seed.doctor();
    const r = await asAnon((db) => db.one("select * from public.public_doctor_profile"));
    if (!r) return seed.doctor();
    return {
      fullName: r.full_name, displayTitle: r.display_title, shortBio: r.short_bio, longBioMd: r.long_bio_md,
      qualifications: r.qualifications, experienceStatement: r.experience_statement, memberships: r.memberships,
      affiliations: r.affiliations, registrationNumber: r.registration_number, registrationCouncil: r.registration_council,
      portraitUrl: r.portrait_url, portraitAlt: r.portrait_alt,
    };
  },
  ["public-doctor"],
  { tags: [TAGS.doctor], revalidate: REVALIDATE },
);

const getAllContent = unstable_cache(
  async (): Promise<Record<string, unknown>> => {
    if (!hasDatabase) return seed.content();
    const rows = await asAnon((db) => db.query("select key, value from public.site_content"));
    return { ...seed.content(), ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
  },
  ["site-content"],
  { tags: [TAGS.content], revalidate: REVALIDATE },
);

export async function getContent<T>(key: string): Promise<T> {
  return (await getAllContent())[key] as T;
}

const getSeoOverrides = unstable_cache(
  async (): Promise<SeoOverride[]> => {
    if (!hasDatabase) return [];
    return asAnon(async (db) =>
      (await db.query("select path, title, description, og_image_url, noindex from public.seo_overrides")).map((r) => ({
        path: r.path, title: r.title, description: r.description, ogImageUrl: r.og_image_url, noindex: r.noindex,
      })),
    );
  },
  ["seo-overrides"],
  { tags: [TAGS.seo], revalidate: REVALIDATE },
);

export async function getSeoOverride(path: string) {
  return (await getSeoOverrides()).find((s) => s.path === path) ?? null;
}
