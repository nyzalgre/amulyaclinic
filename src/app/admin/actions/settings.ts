"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { imageSize } from "image-size";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { TAGS } from "@/lib/data/public";
import { supabaseAdmin } from "@/lib/supabase/server";

const opt = (max: number) => z.string().max(max).optional().transform((v) => (v?.trim() ? v.trim() : null));

// ───────────── Clinic settings (admin only) ─────────────
const settingsSchema = z.object({
  clinicName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200),
  phoneDisplay: z.string().trim().min(8).max(30),
  phoneE164: z.string().trim().regex(/^\+\d{10,15}$/, "Phone (international format) must look like +919810164630"),
  whatsappNumber: z.string().trim().regex(/^\d{10,15}$/, "WhatsApp number: digits only, including country code"),
  whatsappGreeting: z.string().trim().min(5).max(300).refine((v) => !/\b(diagnos|surgery|symptom|pain)\b/i.test(v), "Keep the WhatsApp greeting free of health information."),
  email: z.email(),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200),
  locality: z.string().trim().max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^\d{6}$/, "PIN code must be 6 digits"),
  mapsUrl: z.url(),
  notificationEmails: z.string().max(1000),
  retentionDays: z.coerce.number().int().min(30).max(3650),
});

export async function saveSettings(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/settings?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const v = parsed.data;
  const emails = v.notificationEmails.split(/[\s,;]+/).filter(Boolean);
  if (!emails.every((e) => z.email().safeParse(e).success)) redirect("/admin/settings?error=One%20of%20the%20notification%20emails%20is%20invalid.");

  const days = formData.getAll("hours_days").map(String);
  const hours = formData.getAll("hours_hours").map(String);
  const openingHours = days.map((d, i) => ({ days: d.trim().slice(0, 60), hours: (hours[i] ?? "").trim().slice(0, 60) })).filter((h) => h.days && h.hours);
  const socialLabels = formData.getAll("social_label").map(String);
  const socialUrls = formData.getAll("social_url").map(String);
  const socialLinks = socialLabels
    .map((l, i) => ({ label: l.trim().slice(0, 40), url: (socialUrls[i] ?? "").trim() }))
    .filter((s) => s.label && /^https:\/\/[^\s]+$/.test(s.url));

  await asStaff(staff.id, (db) =>
    db.query(
      `update public.clinic_settings set clinic_name=$1, tagline=$2, phone_display=$3, phone_e164=$4, whatsapp_number=$5, whatsapp_greeting=$6,
         email=$7, address_line1=$8, address_line2=$9, locality=$10, city=$11, state=$12, postal_code=$13, maps_url=$14,
         opening_hours=$15::jsonb, social_links=$16::jsonb, notification_emails=$17, enquiry_retention_days=$18, updated_by=$19 where id = 1`,
      [v.clinicName, v.tagline, v.phoneDisplay, v.phoneE164, v.whatsappNumber, v.whatsappGreeting, v.email, v.addressLine1, v.addressLine2,
        v.locality, v.city, v.state, v.postalCode, v.mapsUrl, openingHours.length ? JSON.stringify(openingHours) : null,
        JSON.stringify(socialLinks), emails, v.retentionDays, staff.id],
    ),
  );
  updateTag(TAGS.clinic);
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

// ───────────── Doctor profile ─────────────
function verifiable(fd: FormData, prefix: string) {
  const labels = fd.getAll(`${prefix}_label`).map(String);
  const details = fd.getAll(`${prefix}_detail`).map(String);
  const verified = fd.getAll(`${prefix}_verified`).map(String); // values are row indexes
  return labels
    .map((l, i) => ({ label: l.trim().slice(0, 160), detail: (details[i] ?? "").trim().slice(0, 240), verified: verified.includes(String(i)) }))
    .filter((x) => x.label);
}

export async function saveDoctor(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const v = z.object({
    fullName: z.string().trim().min(3).max(120),
    displayTitle: z.string().trim().max(160),
    shortBio: z.string().trim().max(600),
    longBioMd: z.string().trim().max(20000),
    experienceStatement: opt(200),
    registrationNumber: opt(80),
    registrationCouncil: opt(160),
    portraitMediaId: z.uuid().optional().or(z.literal("")),
  }).safeParse(Object.fromEntries(formData));
  if (!v.success) redirect(`/admin/doctor?error=${encodeURIComponent(v.error.issues[0].message)}`);
  const d = v.data;
  // Only admins can mark items as verified (publishing credentials publicly).
  const isAdmin = staff.role === "admin";
  const current = await asStaff(staff.id, (db) => db.one("select * from public.doctor_profile where id = 1"));
  const keepVerified = (list: { label: string; detail: string; verified: boolean }[], prev: { label: string; verified: boolean }[]) =>
    isAdmin ? list : list.map((x) => ({ ...x, verified: prev.some((p) => p.label === x.label && p.verified) }));

  await asStaff(staff.id, (db) =>
    db.query(
      `update public.doctor_profile set full_name=$1, display_title=$2, short_bio=$3, long_bio_md=$4, qualifications=$5::jsonb,
         experience_statement=$6, experience_verified=$7, memberships=$8::jsonb, affiliations=$9::jsonb, registration_number=$10,
         registration_council=$11, registration_verified=$12, portrait_media_id=$13, updated_by=$14 where id = 1`,
      [d.fullName, d.displayTitle, d.shortBio, d.longBioMd,
        JSON.stringify(keepVerified(verifiable(formData, "qual"), current?.qualifications ?? [])),
        d.experienceStatement, isAdmin ? formData.get("experienceVerified") === "on" : current?.experience_verified ?? false,
        JSON.stringify(keepVerified(verifiable(formData, "mem"), current?.memberships ?? [])),
        JSON.stringify(keepVerified(verifiable(formData, "aff"), current?.affiliations ?? [])),
        d.registrationNumber, d.registrationCouncil, isAdmin ? formData.get("registrationVerified") === "on" : current?.registration_verified ?? false,
        d.portraitMediaId || current?.portrait_media_id || null, staff.id],
    ),
  );
  updateTag(TAGS.doctor);
  revalidatePath("/", "layout");
  redirect("/admin/doctor?saved=1");
}

// ───────────── Media library ─────────────
const MAX_BYTES = 8 * 1024 * 1024;

/** Identify the real file type from magic bytes — never trust the browser's MIME type or file name. */
function sniff(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (buf.subarray(4, 12).toString("ascii") === "ftypavif") return { mime: "image/avif", ext: "avif" };
  return null;
}

export async function uploadMedia(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) redirect("/admin/media?error=Choose%20an%20image%20to%20upload.");
  if (file.size > MAX_BYTES) redirect("/admin/media?error=Images%20must%20be%208%20MB%20or%20smaller.");
  const alt = String(formData.get("alt") ?? "").trim().slice(0, 300);
  if (alt.length < 3) redirect("/admin/media?error=Please%20describe%20the%20image%20(alt%20text)%20for%20accessibility.");
  const licence = z.enum(["verified", "pending", "not_cleared"]).catch("pending").parse(formData.get("licence"));
  const source = z.enum(["clinic_upload", "ai_assisted", "original_site"]).catch("clinic_upload").parse(formData.get("source"));
  const provenance = String(formData.get("provenance") ?? "").trim().slice(0, 1000) || null;
  if (source === "ai_assisted" && !provenance) redirect("/admin/media?error=AI-assisted%20images%20need%20a%20provenance%20note%20describing%20what%20was%20changed.");

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) redirect("/admin/media?error=Only%20JPEG%2C%20PNG%2C%20WebP%20or%20AVIF%20images%20are%20allowed.");
  let dims: { width?: number; height?: number } = {};
  try { dims = imageSize(buf); } catch { redirect("/admin/media?error=The%20image%20could%20not%20be%20read."); }

  const now = new Date();
  const path = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${type.ext}`;
  const storage = supabaseAdmin().storage.from("media");
  const { error } = await storage.upload(path, buf, { contentType: type.mime, upsert: false, cacheControl: "31536000" });
  if (error) redirect(`/admin/media?error=${encodeURIComponent("Upload failed. Check the storage configuration.")}`);
  const publicUrl = storage.getPublicUrl(path).data.publicUrl;

  await asStaff(staff.id, (db) =>
    db.query(
      `insert into public.media (storage_path, public_url, alt_text, width, height, mime_type, bytes, source, licence, provenance_note, created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8::public.media_source,$9::public.licence_status,$10,$11)`,
      [path, publicUrl, alt, dims.width ?? null, dims.height ?? null, type.mime, buf.length, source, licence, provenance, staff.id],
    ),
  );
  redirect("/admin/media?saved=Image%20uploaded.");
}

export async function updateMedia(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const v = z.object({
    id: z.uuid(),
    alt: z.string().trim().min(3).max(300),
    licence: z.enum(["verified", "pending", "not_cleared"]),
    provenance: z.string().max(1000).optional(),
  }).parse(Object.fromEntries(formData));
  await asStaff(staff.id, (db) =>
    db.query("update public.media set alt_text=$1, licence=$2::public.licence_status, provenance_note=$3 where id=$4", [v.alt, v.licence, v.provenance?.trim() || null, v.id]),
  );
  updateTag(TAGS.treatments);
  updateTag(TAGS.articles);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const id = z.uuid().parse(formData.get("id"));
  const row = await asStaff(staff.id, (db) => db.one<{ storage_path: string | null }>("select storage_path from public.media where id = $1", [id]));
  if (!row) redirect("/admin/media");
  if (!row.storage_path) redirect("/admin/media?error=Bundled%20website%20images%20cannot%20be%20deleted%20here.");
  await supabaseAdmin().storage.from("media").remove([row.storage_path]);
  await asStaff(staff.id, (db) => db.query("delete from public.media where id = $1", [id]));
  updateTag(TAGS.treatments);
  redirect("/admin/media?saved=Image%20deleted.");
}

// ───────────── Staff accounts (admin only) ─────────────
const roleEnum = z.enum(["admin", "editor", "front_desk"]);

export async function createStaff(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const parsed = z.object({
    email: z.email().max(200),
    fullName: z.string().trim().min(2).max(120),
    role: roleEnum,
    password: z.string().min(12, "Temporary password must be at least 12 characters.").max(200),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/users?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const v = parsed.data;
  const { data, error } = await supabaseAdmin().auth.admin.createUser({ email: v.email, password: v.password, email_confirm: true, user_metadata: { full_name: v.fullName } });
  if (error || !data.user) redirect(`/admin/users?error=${encodeURIComponent("Could not create the account (it may already exist).")}`);
  await asStaff(staff.id, (db) =>
    db.query("insert into public.staff_profiles (id, email, full_name, role) values ($1,$2,$3,$4::public.staff_role)", [data.user.id, v.email, v.fullName, v.role]),
  );
  redirect(`/admin/users?saved=${encodeURIComponent(`Account created for ${v.email}. Share the temporary password securely and ask them to change it.`)}`);
}

export async function updateStaff(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const v = z.object({ id: z.uuid(), role: roleEnum, active: z.string().optional() }).parse(Object.fromEntries(formData));
  if (v.id === staff.id && (v.role !== "admin" || v.active !== "on")) redirect("/admin/users?error=You%20cannot%20remove%20your%20own%20admin%20access.");
  await asStaff(staff.id, (db) => db.query("update public.staff_profiles set role=$1::public.staff_role, is_active=$2 where id=$3", [v.role, v.active === "on", v.id]));
  redirect("/admin/users?saved=1");
}
