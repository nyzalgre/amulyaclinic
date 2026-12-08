/** Genuine clinic imagery bundled with the site (see docs/source-inventory/MEDIA.md). */
export type BundledMedia = {
  key: string;
  id: string;
  url: string;
  alt: string;
  caption: string | null;
  width: number;
  height: number;
  mime: string;
  bytes: number;
  source: "original_site" | "clinic_upload" | "ai_assisted";
  licence: "verified" | "pending" | "not_cleared";
  provenance: string;
};

export const bundledMedia: BundledMedia[] = [
  {
    key: "logo", id: "6f1d1b0e-0000-4000-8000-000000000001", url: "/brand/amulya-clinic-logo.png",
    alt: "Amulya Clinic", caption: null, width: 240, height: 71, mime: "image/png", bytes: 3072,
    source: "original_site", licence: "verified", provenance: "Clinic logo from amulyaclinics.in (2025/09/Amulya-Clinic-Logo.png).",
  },
  {
    key: "portrait", id: "6f1d1b0e-0000-4000-8000-000000000002", url: "/images/doctor/dr-charanjeev-sobti-portrait.jpg",
    alt: "Portrait of Dr. Charanjeev Sobti in a white doctor's coat", caption: null, width: 773, height: 819, mime: "image/jpeg", bytes: 79559,
    source: "original_site", licence: "verified", provenance: "Original portrait from amulyaclinics.in (2025/09/dr.-charanjeev-sobti.jpg), unaltered.",
  },
  {
    key: "portrait-cutout", id: "6f1d1b0e-0000-4000-8000-000000000003", url: "/images/doctor/dr-charanjeev-sobti-cutout.webp",
    alt: "Dr. Charanjeev Sobti", caption: null, width: 773, height: 819, mime: "image/webp", bytes: 97076,
    source: "ai_assisted", licence: "verified",
    provenance: "Background removed from the original portrait with Higgsfield's background-removal tool. No generative changes to the person; face, clothing and proportions are unaltered.",
  },
  {
    key: "portrait-hires", id: "6f1d1b0e-0000-4000-8000-000000000004", url: "/images/doctor/dr-charanjeev-sobti-portrait-hires.jpg",
    alt: "Dr. Charanjeev Sobti standing in a white doctor's coat", caption: null, width: 1080, height: 1298, mime: "image/jpeg", bytes: 114524,
    source: "clinic_upload", licence: "verified", provenance: "Higher-resolution original supplied by the client (December 2026), unaltered.",
  },
  {
    key: "consultation", id: "6f1d1b0e-0000-4000-8000-000000000005", url: "/images/doctor/dr-sobti-consultation.webp",
    alt: "Dr. Charanjeev Sobti speaking at his consultation desk", caption: null, width: 1600, height: 900, mime: "image/webp", bytes: 63664,
    source: "original_site", licence: "verified", provenance: "From amulyaclinics.in (2025/12/Dr-Sobti.png), converted to WebP without other changes.",
  },
];

export const mediaByKey = (key: string) => bundledMedia.find((m) => m.key === key)!;
