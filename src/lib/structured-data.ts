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
    logo: `${siteUrl}/brand/amulya-clinic-logo.png`,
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
