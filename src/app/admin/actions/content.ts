"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { TAGS } from "@/lib/data/public";

const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only.").max(120);
const text = (max = 20000) => z.string().max(max).optional().transform((v) => (v ?? "").trim());
const opt = (max: number) => z.string().max(max).optional().transform((v) => (v?.trim() ? v.trim() : null));
const status = z.enum(["draft", "published", "archived"]);
const review = z.enum(["pending", "approved", "changes_requested"]);

function faqsFrom(fd: FormData) {
  const qs = fd.getAll("faq_q").map(String);
  const as = fd.getAll("faq_a").map(String);
  return qs.map((q, i) => ({ q: q.trim(), a: (as[i] ?? "").trim() })).filter((f) => f.q && f.a).slice(0, 30);
}

const pgMessage = (e: unknown) => {
  const msg = e instanceof Error ? e.message : "";
  if (msg.includes("duplicate key")) return "That URL slug is already used by another item.";
  if (msg.includes("Only an admin")) return "Only an admin can give clinical approval.";
  return "Could not save. Please check the fields and try again.";
};

// ───────────── Treatments ─────────────
const treatmentSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  title: z.string().trim().min(2).max(120),
  slug,
  categorySlug: z.string().max(60).optional(),
  summary: text(400),
  intro: text(), involves: text(), suitability: text(), procedureOverview: text(), benefits: text(), risks: text(), recovery: text(),
  consultation: text(),
  status,
  reviewStatus: review.optional(),
  reviewNote: opt(2000),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  seoTitle: opt(70),
  seoDescription: opt(170),
  coverMediaId: z.uuid().optional().or(z.literal("")),
});

export async function saveTreatment(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const parsed = treatmentSchema.safeParse(Object.fromEntries(formData));
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/treatments/${id}` : "/admin/treatments/new";
  if (!parsed.success) redirect(`${back}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  const v = parsed.data;
  const faqs = faqsFrom(formData);
  // Editors cannot approve; their review choice is ignored unless they are admin.
  const reviewStatus = staff.role === "admin" ? v.reviewStatus : undefined;
  let savedId = id;
  try {
    savedId = await asStaff(staff.id, async (db) => {
      const cat = v.categorySlug ? await db.one<{ id: string }>("select id from public.treatment_categories where slug = $1", [v.categorySlug]) : null;
      const vals = [v.title, v.slug, cat?.id ?? null, v.summary, v.intro, v.involves, v.suitability, v.procedureOverview, v.benefits, v.risks,
        v.recovery, JSON.stringify(faqs), v.consultation, v.status, v.sortOrder, v.seoTitle, v.seoDescription, v.coverMediaId || null, v.reviewNote];
      if (id) {
        await db.query(
          `update public.treatments set title=$1, slug=$2, category_id=$3, summary=$4, intro=$5, involves=$6, suitability=$7, procedure_overview=$8,
             benefits=$9, risks=$10, recovery=$11, faqs=$12::jsonb, consultation=$13, status=$14::public.content_status, sort_order=$15,
             seo_title=$16, seo_description=$17, cover_media_id=$18, review_note=$19
             ${reviewStatus ? ", clinical_review_status = $21::public.review_status" : ""}
           where id = $20`,
          reviewStatus ? [...vals, id, reviewStatus] : [...vals, id],
        );
        return id;
      }
      const row = await db.one<{ id: string }>(
        `insert into public.treatments (title, slug, category_id, summary, intro, involves, suitability, procedure_overview, benefits, risks, recovery,
           faqs, consultation, status, sort_order, seo_title, seo_description, cover_media_id, review_note, clinical_review_status)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14::public.content_status,$15,$16,$17,$18,$19, $20::public.review_status) returning id`,
        [...vals, reviewStatus ?? "pending"],
      );
      return row!.id;
    });
  } catch (e) {
    redirect(`${back}?error=${encodeURIComponent(pgMessage(e))}`);
  }
  updateTag(TAGS.treatments);
  revalidatePath("/treatments", "layout");
  redirect(`/admin/treatments/${savedId}?saved=1`);
}

export async function deleteTreatment(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const id = z.uuid().parse(formData.get("id"));
  await asStaff(staff.id, (db) => db.query("delete from public.treatments where id = $1", [id]));
  updateTag(TAGS.treatments);
  redirect(`/admin/treatments?saved=${encodeURIComponent("Treatment deleted.")}`);
}

// ───────────── Articles ─────────────
const articleSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  title: z.string().trim().min(2).max(200),
  slug,
  excerpt: text(400),
  bodyMd: text(60000),
  authorName: z.string().trim().min(2).max(120),
  related: z.string().max(1000).optional(),
  status,
  reviewStatus: review.optional(),
  reviewNote: opt(4000),
  publishedAt: z.string().optional(),
  seoTitle: opt(70),
  seoDescription: opt(170),
  coverMediaId: z.uuid().optional().or(z.literal("")),
});

export async function saveArticle(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const id = String(formData.get("id") || "");
  const back = id ? `/admin/articles/${id}` : "/admin/articles/new";
  const parsed = articleSchema.safeParse({ ...Object.fromEntries(formData), related: formData.getAll("related").join(",") });
  if (!parsed.success) redirect(`${back}?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid input")}`);
  const v = parsed.data;
  const reviewStatus = staff.role === "admin" ? v.reviewStatus : undefined;
  const related = (v.related ?? "").split(",").filter((s) => /^[a-z0-9-]+$/.test(s));
  const publishedAt = v.publishedAt && !Number.isNaN(Date.parse(v.publishedAt)) ? new Date(v.publishedAt).toISOString() : v.status === "published" ? new Date().toISOString() : null;
  let savedId = id;
  try {
    savedId = await asStaff(staff.id, async (db) => {
      const vals = [v.title, v.slug, v.excerpt, v.bodyMd, v.authorName, related, v.status, publishedAt, v.seoTitle, v.seoDescription, v.coverMediaId || null, v.reviewNote];
      if (id) {
        await db.query(
          `update public.articles set title=$1, slug=$2, excerpt=$3, body_md=$4, author_name=$5, related_treatment_slugs=$6, status=$7::public.content_status,
             published_at=$8, seo_title=$9, seo_description=$10, cover_media_id=$11, review_note=$12
             ${reviewStatus ? ", clinical_review_status = $14::public.review_status" : ""} where id = $13`,
          reviewStatus ? [...vals, id, reviewStatus] : [...vals, id],
        );
        return id;
      }
      const row = await db.one<{ id: string }>(
        `insert into public.articles (title, slug, excerpt, body_md, author_name, related_treatment_slugs, status, published_at, seo_title, seo_description,
           cover_media_id, review_note, clinical_review_status)
         values ($1,$2,$3,$4,$5,$6,$7::public.content_status,$8,$9,$10,$11,$12,$13::public.review_status) returning id`,
        [...vals, reviewStatus ?? "pending"],
      );
      return row!.id;
    });
  } catch (e) {
    redirect(`${back}?error=${encodeURIComponent(pgMessage(e))}`);
  }
  updateTag(TAGS.articles);
  revalidatePath("/articles", "layout");
  redirect(`/admin/articles/${savedId}?saved=1`);
}

export async function deleteArticle(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const id = z.uuid().parse(formData.get("id"));
  await asStaff(staff.id, (db) => db.query("delete from public.articles where id = $1", [id]));
  updateTag(TAGS.articles);
  redirect(`/admin/articles?saved=${encodeURIComponent("Article deleted.")}`);
}

// ───────────── Site content (structured JSON blocks) ─────────────
export async function saveContent(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const key = z.string().regex(/^[a-z0-9_.-]+$/).parse(formData.get("key"));
  let value: unknown;
  try {
    value = JSON.parse(String(formData.get("value") ?? ""));
  } catch {
    redirect(`/admin/content/${key}?error=${encodeURIComponent("The content could not be read. Please try again.")}`);
  }
  if (JSON.stringify(value).length > 100_000) redirect(`/admin/content/${key}?error=Content%20is%20too%20long.`);
  await asStaff(staff.id, (db) => db.query("update public.site_content set value = $1::jsonb, updated_by = $2 where key = $3", [JSON.stringify(value), staff.id, key]));
  updateTag(TAGS.content);
  revalidatePath("/", "layout");
  redirect(`/admin/content/${key}?saved=1`);
}

// ───────────── SEO overrides ─────────────
const seoSchema = z.object({
  path: z.string().regex(/^\/[a-z0-9\-/]*$/, "Path must start with / and use lowercase letters, numbers, hyphens."),
  title: opt(70),
  description: opt(170),
  ogImageUrl: opt(500),
  noindex: z.string().optional(),
});

export async function saveSeo(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const parsed = seoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/seo?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  const v = parsed.data;
  await asStaff(staff.id, (db) =>
    db.query(
      `insert into public.seo_overrides (path, title, description, og_image_url, noindex, updated_by) values ($1,$2,$3,$4,$5,$6)
       on conflict (path) do update set title=excluded.title, description=excluded.description, og_image_url=excluded.og_image_url, noindex=excluded.noindex, updated_by=excluded.updated_by`,
      [v.path, v.title, v.description, v.ogImageUrl, v.noindex === "on", staff.id],
    ),
  );
  updateTag(TAGS.seo);
  revalidatePath(v.path);
  redirect("/admin/seo?saved=1");
}

export async function deleteSeo(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const path = z.string().startsWith("/").parse(formData.get("path"));
  await asStaff(staff.id, (db) => db.query("delete from public.seo_overrides where path = $1", [path]));
  updateTag(TAGS.seo);
  redirect("/admin/seo?saved=1");
}

// ───────────── Approval items ─────────────
export async function updateApproval(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const id = z.uuid().parse(formData.get("id"));
  const resolve = formData.get("action") === "resolve";
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000) || null;
  await asStaff(staff.id, (db) =>
    db.query(
      `update public.approval_items set status = $1::public.approval_status, resolution_note = coalesce($2, resolution_note),
         resolved_at = case when $1 = 'resolved' then now() else null end, resolved_by = case when $1 = 'resolved' then $3::uuid else null end where id = $4`,
      [resolve ? "resolved" : "open", note, staff.id, id],
    ),
  );
  redirect("/admin/approvals?saved=1");
}

export async function addApproval(formData: FormData) {
  const staff = await requireStaff(["admin", "editor"]);
  const v = z.object({ area: z.string().trim().min(2).max(60), title: z.string().trim().min(3).max(200), detail: z.string().max(2000).optional() }).parse(Object.fromEntries(formData));
  await asStaff(staff.id, (db) => db.query("insert into public.approval_items (area, title, detail) values ($1,$2,$3)", [v.area, v.title, v.detail ?? ""]));
  redirect("/admin/approvals?saved=1");
}
