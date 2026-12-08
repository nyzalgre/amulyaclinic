import "server-only";
import { categories as seedCategories, treatments as seedTreatments } from "@/content/treatments";
import { clinicSettings, doctorProfile, siteContent } from "@/content/site";
import { mediaByKey } from "@/content/media";
import type { Category, PublicArticle, PublicClinic, PublicDoctor, PublicTreatment } from "./types";

/** Used only when DATABASE_URL is absent (design previews). Applies the same masking as the SQL views. */
export const categories = (): Category[] => seedCategories;

export const treatments = (): PublicTreatment[] =>
  seedTreatments
    .filter((t) => (t.status ?? "published") === "published")
    .map((t) => {
      const c = seedCategories.find((x) => x.slug === t.category);
      return {
        slug: t.slug, title: t.title, summary: t.summary, consultation: t.consultation ?? "",
        categorySlug: c?.slug ?? null, categoryName: c?.name ?? null, sortOrder: t.sortOrder,
        updatedAt: new Date("2026-12-08").toISOString(), seoTitle: null, seoDescription: null,
        coverUrl: null, coverAlt: null,
        clinicallyApproved: false, intro: null, involves: null, suitability: null, procedureOverview: null,
        benefits: null, risks: null, recovery: null, faqs: [],
      };
    });

export const articles = (): PublicArticle[] => []; // none are clinically approved in the seed

export const clinic = (): PublicClinic => ({ ...clinicSettings, socialLinks: clinicSettings.socialLinks });

export const doctor = (): PublicDoctor => {
  const p = mediaByKey("portrait-hires");
  return {
    fullName: doctorProfile.fullName, displayTitle: doctorProfile.displayTitle, shortBio: doctorProfile.shortBio,
    longBioMd: doctorProfile.longBioMd,
    qualifications: doctorProfile.qualifications.filter((q) => q.verified),
    experienceStatement: doctorProfile.experienceVerified ? doctorProfile.experienceStatement : null,
    memberships: doctorProfile.memberships.filter((q) => q.verified),
    affiliations: doctorProfile.affiliations.filter((q) => q.verified),
    registrationNumber: doctorProfile.registrationVerified ? doctorProfile.registrationNumber : null,
    registrationCouncil: doctorProfile.registrationVerified ? doctorProfile.registrationCouncil : null,
    portraitUrl: p.url, portraitAlt: p.alt,
  };
};

export const content = (): Record<string, unknown> =>
  Object.fromEntries(Object.entries(siteContent).map(([k, v]) => [k, v.value]));
