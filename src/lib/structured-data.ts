import type { PublicClinic, PublicDoctor } from "./data/types";

/**
 * Only facts that are verified and visible on the page are included.
 * Opening hours, ratings, reviews and prices are deliberately omitted.
 */
export function clinicJsonLd(clinic: PublicClinic, doctor: PublicDoctor, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": `${siteUrl}/#clinic`,
    name: clinic.clinicName,
    url: siteUrl,
    logo: `${siteUrl}/brand/amulya-monogram-512.png`,
    image: `${siteUrl}/images/doctor/dr-sobti-consultation.webp`,
    telephone: clinic.phoneE164,
    email: clinic.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: [clinic.addressLine1, clinic.addressLine2].filter(Boolean).join(", "),
      addressLocality: clinic.city,
      addressRegion: clinic.state,
      postalCode: clinic.postalCode,
      addressCountry: "IN",
    },
    hasMap: clinic.mapsUrl,
    medicalSpecialty: "PlasticSurgery",
    areaServed: { "@type": "City", name: "New Delhi" },
    isAcceptingNewPatients: true,
    sameAs: clinic.socialLinks.map((s) => s.url),
    employee: { "@type": "Physician", name: doctor.fullName, url: `${siteUrl}/dr-charanjeev-sobti` },
  };
}

export function physicianJsonLd(doctor: PublicDoctor, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${siteUrl}/dr-charanjeev-sobti#physician`,
    name: doctor.fullName,
    url: `${siteUrl}/dr-charanjeev-sobti`,
    image: doctor.portraitUrl ? (doctor.portraitUrl.startsWith("http") ? doctor.portraitUrl : `${siteUrl}${doctor.portraitUrl}`) : undefined,
    worksFor: { "@id": `${siteUrl}/#clinic` },
    medicalSpecialty: "PlasticSurgery",
    ...(doctor.qualifications.length
      ? { hasCredential: doctor.qualifications.map((q) => ({ "@type": "EducationalOccupationalCredential", name: q.label })) }
      : {}),
  };
}

export function websiteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "Amulya Clinic",
    url: siteUrl,
    inLanguage: "en-IN",
    publisher: { "@id": `${siteUrl}/#clinic` },
  };
}

/** A treatment page. Only describes the procedure by name and links it to the clinic; no outcomes, prices or ratings. */
export function procedureJsonLd(t: { slug: string; title: string; summary: string; categoryName: string | null }, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "@id": `${siteUrl}/treatments/${t.slug}#page`,
    url: `${siteUrl}/treatments/${t.slug}`,
    name: t.title,
    description: t.summary,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@type": "MedicalProcedure", name: t.title, description: t.summary, ...(t.categoryName ? { bodyLocation: t.categoryName } : {}) },
    provider: { "@id": `${siteUrl}/#clinic` },
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function guideJsonLd(g: { slug: string; title: string; description: string; updated: string }, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${siteUrl}/guides/${g.slug}#article`,
    headline: g.title,
    description: g.description,
    url: `${siteUrl}/guides/${g.slug}`,
    dateModified: g.updated,
    inLanguage: "en-IN",
    image: `${siteUrl}/og?${new URLSearchParams({ title: g.title, kicker: "Patient guide" }).toString()}`,
    author: { "@type": "Organization", "@id": `${siteUrl}/#clinic`, name: "Amulya Clinic" },
    publisher: { "@id": `${siteUrl}/#clinic` },
  };
}
