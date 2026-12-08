import type { PublicClinic } from "./data/types";

export const whatsappHref = (c: Pick<PublicClinic, "whatsappNumber" | "whatsappGreeting">) =>
  `https://wa.me/${c.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(c.whatsappGreeting)}`;

export const telHref = (c: Pick<PublicClinic, "phoneE164">) => `tel:${c.phoneE164}`;

export const directionsHref = (c: Pick<PublicClinic, "addressLine1" | "city" | "postalCode" | "clinicName">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${c.clinicName}, ${c.addressLine1}, ${c.city} ${c.postalCode}`)}`;

export const mapEmbedSrc = (c: Pick<PublicClinic, "addressLine1" | "city" | "postalCode" | "clinicName">) =>
  `https://www.google.com/maps?q=${encodeURIComponent(`${c.clinicName}, ${c.addressLine1}, ${c.city} ${c.postalCode}`)}&output=embed`;

export const fullAddress = (c: PublicClinic) =>
  [c.addressLine1, c.addressLine2, c.locality, `${c.city}, ${c.state} ${c.postalCode}`].filter(Boolean).join(", ");

export const primaryNav = [
  { href: "/treatments", label: "Treatments" },
  { href: "/dr-charanjeev-sobti", label: "Dr. Sobti" },
  { href: "/about", label: "The clinic" },
  { href: "/guides", label: "Patient guides" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
] as const;
