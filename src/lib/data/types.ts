import type { Faq, OpeningHours, SocialLink, VerifiableItem } from "@/content/types";

export type Category = { slug: string; name: string; description: string; sortOrder: number };

export type PublicTreatment = {
  slug: string;
  title: string;
  summary: string;
  consultation: string;
  categorySlug: string | null;
  categoryName: string | null;
  sortOrder: number;
  updatedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  coverUrl: string | null;
  coverAlt: string | null;
  clinicallyApproved: boolean;
  intro: string | null;
  involves: string | null;
  suitability: string | null;
  procedureOverview: string | null;
  benefits: string | null;
  risks: string | null;
  recovery: string | null;
  faqs: Faq[];
};

export type PublicArticle = {
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  authorName: string;
  relatedTreatmentSlugs: string[];
  publishedAt: string;
  updatedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  coverUrl: string | null;
  coverAlt: string | null;
};

export type PublicClinic = {
  clinicName: string;
  tagline: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  whatsappGreeting: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  locality: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  mapsUrl: string;
  openingHours: OpeningHours | null;
  socialLinks: SocialLink[];
};

export type PublicDoctor = {
  fullName: string;
  displayTitle: string;
  shortBio: string;
  longBioMd: string;
  qualifications: VerifiableItem[];
  experienceStatement: string | null;
  memberships: VerifiableItem[];
  affiliations: VerifiableItem[];
  registrationNumber: string | null;
  registrationCouncil: string | null;
  portraitUrl: string | null;
  portraitAlt: string | null;
};

export type SeoOverride = { path: string; title: string | null; description: string | null; ogImageUrl: string | null; noindex: boolean };
