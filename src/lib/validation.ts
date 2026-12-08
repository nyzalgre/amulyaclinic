import { z } from "zod";

/** Shared between client (instant feedback) and server (authoritative) validation. */
const trimmed = (max: number) => z.string().trim().max(max);
const indianOrIntlPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .refine((v) => /^\+?\d{10,15}$/.test(v), "Enter a valid mobile number (10–15 digits).");
const optionalEmail = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((v) => (v ? v.toLowerCase() : undefined))
  .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email address.");

export const ATTRIBUTION_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "referrer", "landing"] as const;

/** Campaign parameters captured in the browser (see AttributionCapture). Unknown keys and oversized values are dropped. */
const attribution = z
  .string()
  .max(1500)
  .optional()
  .transform((raw) => {
    if (!raw) return {} as Record<string, string>;
    try {
      const obj = JSON.parse(raw) as Record<string, unknown>;
      const out: Record<string, string> = {};
      for (const k of ATTRIBUTION_KEYS) {
        const v = obj?.[k];
        if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, k === "referrer" || k === "landing" ? 200 : 100);
      }
      return out;
    } catch {
      return {} as Record<string, string>;
    }
  });

const antiSpam = {
  company: z.string().max(0, "Leave this field empty.").optional().default(""), // honeypot
  startedAt: z.coerce.number().int().positive(),
  sourcePage: z.string().max(200).optional(),
  attribution,
};

export const appointmentSchema = z.object({
  fullName: trimmed(120).min(2, "Please enter your full name."),
  phone: indianOrIntlPhone,
  email: optionalEmail.refine((v) => Boolean(v), "Please enter your email address."),
  treatment: trimmed(80).optional(),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Choose a valid date.")
    .refine((v) => {
      if (!v) return true;
      const d = new Date(`${v}T00:00:00+05:30`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const max = new Date(today);
      max.setFullYear(max.getFullYear() + 1);
      return d >= today && d <= max;
    }, "Choose a date within the next 12 months."),
  timePreference: z.enum(["morning", "afternoon", "evening", "any"]).default("any"),
  message: trimmed(1500).optional(),
  privacyAck: z.literal("on", { error: "Please confirm you have read the privacy notice." }),
  ...antiSpam,
});

export const contactSchema = z
  .object({
    fullName: trimmed(120).min(2, "Please enter your name."),
    phone: indianOrIntlPhone.optional().or(z.literal("").transform(() => undefined)),
    email: optionalEmail,
    subject: trimmed(160).optional(),
    message: trimmed(2000).min(2, "Please write a short message."),
    privacyAck: z.literal("on", { error: "Please confirm you have read the privacy notice." }),
    ...antiSpam,
  })
  .refine((v) => v.phone || v.email, { message: "Give a phone number or email so we can reply.", path: ["phone"] });

export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> }
  | { status: "success"; reference: string; emailed: boolean };

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

/** Strip characters that could break e-mail headers or CSV exports. */
export const safeLine = (s: string | undefined | null) => (s ?? "").replace(/[\r\n\t]+/g, " ").trim();
