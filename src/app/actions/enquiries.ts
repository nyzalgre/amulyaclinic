"use server";

import { after } from "next/server";
import { asSystem } from "@/lib/db";
import { env, hasDatabase, siteUrl } from "@/lib/env";
import { sendMail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { appointmentSchema, contactSchema, fieldErrors, safeLine, type FormState } from "@/lib/validation";
import { getClinic, getTreatments } from "@/lib/data/public";
import { PRIVACY_NOTICE_VERSION } from "@/content/site";

const TIME_LABEL = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "No preference" } as const;
const UNAVAILABLE: FormState = {
  status: "error",
  message: "Online enquiries are temporarily unavailable. Please call or WhatsApp the clinic instead.",
};

/** Bots that fill the honeypot or submit instantly get a convincing response but nothing is stored. */
function looksAutomated(company: string | undefined, startedAt: number) {
  return Boolean(company) || Date.now() - startedAt < env.ENQUIRY_MIN_FILL_MS || Date.now() - startedAt > 1000 * 60 * 60 * 6;
}

async function notificationRecipients(): Promise<string[]> {
  const row = await asSystem((db) => db.one<{ notification_emails: string[] }>("select notification_emails from public.clinic_settings where id = 1"));
  return row?.notification_emails ?? [];
}

export async function submitAppointment(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = appointmentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const v = parsed.data;
  if (looksAutomated(v.company, v.startedAt)) return { status: "success", reference: "APT-RECEIVED", emailed: false };
  if (!(await rateLimit("appointment", 5, 600))) {
    return { status: "error", message: "Too many enquiries from this connection. Please wait a few minutes or call the clinic." };
  }
  if (!hasDatabase) return UNAVAILABLE;

  const treatments = await getTreatments();
  const t = treatments.find((x) => x.slug === v.treatment);
  const treatmentLabel = t?.title ?? (v.treatment === "general" ? "General consultation" : null);

  let reference: string;
  try {
    const row = await asSystem((db) =>
      db.one<{ reference: string }>(
        `insert into public.appointment_enquiries
           (full_name, phone, email, treatment_slug, treatment_label, preferred_date, time_preference, message, privacy_ack, privacy_notice_version, source_page, attribution)
         values ($1, $2, $3, $4, $5, $6, $7, $8, true, $9, $10, $11::jsonb) returning reference`,
        [v.fullName, v.phone, v.email ?? null, t?.slug ?? null, treatmentLabel, v.preferredDate || null, v.timePreference,
          v.message || null, PRIVACY_NOTICE_VERSION, v.sourcePage?.slice(0, 200) ?? null, JSON.stringify(v.attribution)],
      ),
    );
    reference = row!.reference;
  } catch (e) {
    console.error("[enquiry] appointment insert failed:", e instanceof Error ? e.message.slice(0, 120) : "unknown");
    return UNAVAILABLE;
  }

  const willEmail = env.EMAIL_PROVIDER !== "none";
  after(async () => {
    const clinic = await getClinic();
    await sendMail({
      to: await notificationRecipients(),
      subject: `New appointment enquiry ${reference}`,
      replyTo: v.email,
      text: [
        `A new appointment enquiry was submitted on the website.`,
        ``,
        `Reference: ${reference}`,
        `Name: ${safeLine(v.fullName)}`,
        `Mobile: ${safeLine(v.phone)}`,
        `Email: ${safeLine(v.email) || "—"}`,
        `Treatment of interest: ${treatmentLabel ?? "Not specified"}`,
        `Preferred date: ${v.preferredDate || "Not specified"} (${TIME_LABEL[v.timePreference]})`,
        ``,
        `Open the admin panel to view the message and update the status:`,
        `${siteUrl}/admin/appointments`,
      ].join("\n"),
    });
    if (v.email) {
      await sendMail({
        to: [v.email],
        subject: `We've received your enquiry — ${clinic.clinicName}`,
        text: [
          `Dear ${safeLine(v.fullName)},`,
          ``,
          `Thank you for contacting ${clinic.clinicName}. We have received your enquiry (reference ${reference}).`,
          ``,
          `Please note: this is not a confirmed appointment. A member of the clinic team will contact you to arrange a consultation time.`,
          ``,
          `If you need to reach us sooner, call or WhatsApp ${clinic.phoneDisplay}.`,
          ``,
          `${clinic.clinicName}`,
          `${clinic.addressLine1}, ${clinic.city} ${clinic.postalCode}`,
          ``,
          `Please do not reply with medical records or photographs.`,
        ].join("\n"),
      });
    }
  });

  return { status: "success", reference, emailed: willEmail && Boolean(v.email) };
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const v = parsed.data;
  if (looksAutomated(v.company, v.startedAt)) return { status: "success", reference: "MSG-RECEIVED", emailed: false };
  if (!(await rateLimit("contact", 5, 600))) {
    return { status: "error", message: "Too many messages from this connection. Please wait a few minutes or call the clinic." };
  }
  if (!hasDatabase) return UNAVAILABLE;

  let reference: string;
  try {
    const row = await asSystem((db) =>
      db.one<{ reference: string }>(
        `insert into public.contact_enquiries (full_name, phone, email, subject, message, privacy_ack, privacy_notice_version, source_page, attribution)
         values ($1, $2, $3, $4, $5, true, $6, $7, $8::jsonb) returning reference`,
        [v.fullName, v.phone ?? null, v.email ?? null, v.subject || null, v.message, PRIVACY_NOTICE_VERSION, v.sourcePage?.slice(0, 200) ?? null, JSON.stringify(v.attribution)],
      ),
    );
    reference = row!.reference;
  } catch (e) {
    console.error("[enquiry] contact insert failed:", e instanceof Error ? e.message.slice(0, 120) : "unknown");
    return UNAVAILABLE;
  }

  after(async () => {
    await sendMail({
      to: await notificationRecipients(),
      subject: `New website message ${reference}`,
      replyTo: v.email,
      text: [
        `A new message was sent from the website contact form.`,
        ``,
        `Reference: ${reference}`,
        `Name: ${safeLine(v.fullName)}`,
        `Mobile: ${safeLine(v.phone) || "—"}`,
        `Email: ${safeLine(v.email) || "—"}`,
        `Subject: ${safeLine(v.subject) || "—"}`,
        ``,
        `Read the message in the admin panel: ${siteUrl}/admin/messages`,
      ].join("\n"),
    });
  });

  return { status: "success", reference, emailed: false };
}
