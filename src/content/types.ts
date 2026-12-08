export type Faq = { q: string; a: string };

export type SeedCategory = { slug: string; name: string; description: string; sortOrder: number };

export type SeedTreatment = {
  slug: string;
  title: string;
  category: string;
  sortOrder: number;
  status?: "draft" | "published" | "archived";
  legacySlugs: string[];
  summary: string;
  consultation?: string;
  intro: string;
  involves: string;
  suitability: string;
  procedureOverview: string;
  benefits: string;
  risks: string;
  recovery: string;
  faqs: Faq[];
};

export type SeedArticle = {
  slug: string;
  title: string;
  excerpt: string;
  bodyMd: string;
  legacySlugs: string[];
  publishedAt: string;
  reviewNotes: string[];
  relatedTreatments: string[];
};

export type VerifiableItem = { label: string; detail?: string; verified: boolean };

export type OpeningHours = { days: string; hours: string }[];

export type SocialLink = { label: string; url: string };
