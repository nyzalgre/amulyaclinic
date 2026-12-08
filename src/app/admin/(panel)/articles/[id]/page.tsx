import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { deleteArticle, saveArticle } from "@/app/admin/actions/content";
import { Badge, Card, Flash, PageHeader, Select, TextArea, TextInput, btn, fmtDateTime } from "@/components/admin/ui";
import { MarkdownField } from "@/components/admin/editors";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Edit article" };

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { a, treatments, media } = await asStaff(staff.id, async (db) => ({
    a: isNew ? null : await db.one("select a.*, s.full_name as reviewer from public.articles a left join public.staff_profiles s on s.id = a.reviewed_by where a.id = $1", [id]),
    treatments: await db.query("select slug, title from public.treatments order by title"),
    media: await db.query("select id, alt_text, licence from public.media order by created_at desc limit 200"),
  }));
  if (!isNew && !a) notFound();
  const v = (k: string) => (a?.[k] as string) ?? "";
  const isAdmin = staff.role === "admin";
  const related: string[] = a?.related_treatment_slugs ?? [];
  const pub = a?.published_at ? new Date(a.published_at).toISOString().slice(0, 16) : "";

  return (
    <>
      <PageHeader title={isNew ? "New article" : `Edit: ${a!.title}`} actions={<Link href="/admin/articles" className={btn.secondary}>← All articles</Link>} />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveArticle} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <input type="hidden" name="id" value={isNew ? "" : id} />
        <div className="space-y-6">
          <Card>
            <div className="grid gap-4">
              <TextInput label="Title" name="title" defaultValue={v("title")} required maxLength={200} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="URL slug" name="slug" defaultValue={v("slug")} required pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="/articles/slug" />
                <TextInput label="Author" name="authorName" defaultValue={v("author_name") || "Dr. Charanjeev Sobti"} required />
              </div>
              <TextArea label="Excerpt" name="excerpt" defaultValue={v("excerpt")} rows={3} maxLength={400} hint="Shown on article lists." />
              <MarkdownField name="bodyMd" label="Article body (markdown)" defaultValue={v("body_md")} rows={22} hint="Use ## for section headings. Avoid guarantees, superlatives and criticism of other clinicians." />
            </div>
          </Card>
          <Card title="Search engines">
            <div className="grid gap-4">
              <TextInput label="SEO title" name="seoTitle" defaultValue={v("seo_title")} maxLength={70} />
              <TextArea label="Meta description" name="seoDescription" defaultValue={v("seo_description")} rows={2} maxLength={170} />
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publishing">
            <Select label="Status" name="status" defaultValue={v("status") || "draft"} options={[{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived" }]} />
            <TextInput className="mt-4" label="Publish date" name="publishedAt" type="datetime-local" defaultValue={pub} />
            <div className="mt-4"><SubmitButton>Save article</SubmitButton></div>
          </Card>
          <Card title="Clinical review">
            <p className="mb-3 text-sm">Current: <Badge value={v("clinical_review_status") || "pending"} /></p>
            {a?.reviewed_at && <p className="mb-3 text-xs text-muted">Approved by {a.reviewer ?? "admin"} on {fmtDateTime(a.reviewed_at)}</p>}
            {isAdmin ? (
              <Select label="Set review status" name="reviewStatus" defaultValue={v("clinical_review_status") || "pending"} options={[
                { value: "pending", label: "Pending review" }, { value: "approved", label: "Approved" }, { value: "changes_requested", label: "Changes requested" },
              ]} />
            ) : <p className="text-xs text-muted">Only an admin can approve. Editing an approved article&apos;s text returns it to review.</p>}
            <TextArea className="mt-4" label="Review notes" name="reviewNote" defaultValue={v("review_note")} rows={6} />
          </Card>
          <Card title="Related treatments">
            <div className="max-h-64 space-y-1.5 overflow-y-auto text-sm">
              {treatments.map((t) => (
                <label key={t.slug} className="flex items-center gap-2">
                  <input type="checkbox" name="related" value={t.slug} defaultChecked={related.includes(t.slug)} className="size-4 accent-forest-800" /> {t.title}
                </label>
              ))}
            </div>
          </Card>
          <Card title="Cover image">
            <Select name="coverMediaId" label="Image" defaultValue={v("cover_media_id")} options={[{ value: "", label: "None (abstract artwork)" }, ...media.map((m) => ({ value: m.id, label: `${m.alt_text.slice(0, 50)}${m.licence !== "verified" ? " (licence not verified)" : ""}` }))]} />
          </Card>
        </div>
      </form>
      {!isNew && isAdmin && (
        <form action={deleteArticle} className="mt-8">
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="danger" confirm="Delete this article permanently?">Delete article</SubmitButton>
        </form>
      )}
    </>
  );
}
