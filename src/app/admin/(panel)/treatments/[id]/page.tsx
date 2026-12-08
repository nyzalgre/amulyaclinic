import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { deleteTreatment, saveTreatment } from "@/app/admin/actions/content";
import { Badge, Card, Flash, PageHeader, Select, TextArea, TextInput, btn, fmtDateTime } from "@/components/admin/ui";
import { MarkdownField, Repeater } from "@/components/admin/editors";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Edit treatment" };

export default async function EditTreatment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { t, categories, media } = await asStaff(staff.id, async (db) => ({
    t: isNew ? null : await db.one(`select t.*, c.slug as category_slug, s.full_name as reviewer from public.treatments t
                                     left join public.treatment_categories c on c.id = t.category_id
                                     left join public.staff_profiles s on s.id = t.reviewed_by where t.id = $1`, [id]),
    categories: await db.query("select slug, name from public.treatment_categories order by sort_order"),
    media: await db.query("select id, alt_text, licence from public.media order by created_at desc limit 200"),
  }));
  if (!isNew && !t) notFound();
  const v = (k: string) => (t?.[k] as string) ?? "";
  const isAdmin = staff.role === "admin";

  return (
    <>
      <PageHeader
        title={isNew ? "New treatment" : `Edit: ${t!.title}`}
        actions={
          <>
            <Link href="/admin/treatments" className={btn.secondary}>← All treatments</Link>
            {!isNew && t!.status === "published" && <a href={`/treatments/${t!.slug}`} target="_blank" className={btn.secondary}>View <ExternalLink className="size-4" /></a>}
          </>
        }
      />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveTreatment} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <input type="hidden" name="id" value={isNew ? "" : id} />
        <div className="space-y-6">
          <Card title="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Title" name="title" defaultValue={v("title")} required maxLength={120} />
              <TextInput label="URL slug" name="slug" defaultValue={v("slug")} required pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="Appears as /treatments/slug. Changing it breaks existing links." />
              <Select label="Category" name="categorySlug" defaultValue={v("category_slug")} options={[{ value: "", label: "— None —" }, ...categories.map((c) => ({ value: c.slug, label: c.name }))]} />
              <TextInput label="Sort order" name="sortOrder" type="number" min={0} defaultValue={String(t?.sort_order ?? 100)} />
            </div>
            <TextArea className="mt-4" label="Summary (always public)" name="summary" defaultValue={v("summary")} rows={2} maxLength={400} hint="One neutral sentence describing what the treatment is. No outcome claims." />
          </Card>

          <Card title="Clinical content" description="Hidden on the website until clinically approved. Markdown is supported (**bold**, - lists). Avoid guarantees, superlatives and unverified figures.">
            <div className="space-y-5">
              <MarkdownField name="intro" label="Treatment introduction" defaultValue={v("intro")} rows={4} />
              <MarkdownField name="involves" label="What the treatment involves" defaultValue={v("involves")} rows={5} />
              <MarkdownField name="suitability" label="Who may be suitable for assessment" defaultValue={v("suitability")} rows={4} />
              <MarkdownField name="procedureOverview" label="Procedure overview" defaultValue={v("procedure_overview")} rows={4} />
              <div className="grid gap-5 lg:grid-cols-2">
                <MarkdownField name="benefits" label="Potential benefits" defaultValue={v("benefits")} rows={5} />
                <MarkdownField name="risks" label="Risks" defaultValue={v("risks")} rows={5} />
              </div>
              <MarkdownField name="recovery" label="Recovery information" defaultValue={v("recovery")} rows={4} />
              <div>
                <p className="mb-2 text-[0.8rem] font-semibold text-ink-soft">FAQs</p>
                <Repeater
                  fields={[{ name: "faq_q", label: "Question" }, { name: "faq_a", label: "Answer", multiline: true }]}
                  initial={((t?.faqs as { q: string; a: string }[]) ?? []).map((f) => ({ faq_q: f.q, faq_a: f.a }))}
                  addLabel="Add FAQ"
                />
              </div>
            </div>
          </Card>

          <Card title="Consultation and evaluation" description="Describes the clinic's process (non-clinical). Shown publicly even before clinical approval.">
            <MarkdownField name="consultation" label="Consultation process" defaultValue={v("consultation")} rows={8} />
          </Card>

          <Card title="Search engines">
            <div className="grid gap-4">
              <TextInput label="SEO title" name="seoTitle" defaultValue={v("seo_title")} maxLength={70} hint="Up to 70 characters. Leave blank to use the default." />
              <TextArea label="Meta description" name="seoDescription" defaultValue={v("seo_description")} maxLength={170} rows={2} hint="Up to 170 characters." />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Publishing">
            <Select label="Status" name="status" defaultValue={v("status") || "draft"} options={[{ value: "draft", label: "Draft (hidden)" }, { value: "published", label: "Published" }, { value: "archived", label: "Archived (hidden)" }]} />
            <div className="mt-4"><SubmitButton>Save treatment</SubmitButton></div>
            {!isNew && <p className="mt-3 text-xs text-muted">Last updated {fmtDateTime(t!.updated_at)}</p>}
          </Card>

          <Card title="Clinical review">
            <p className="mb-3 text-sm">Current: <Badge value={v("clinical_review_status") || "pending"} /></p>
            {t?.reviewed_at && <p className="mb-3 text-xs text-muted">Approved by {t.reviewer ?? "admin"} on {fmtDateTime(t.reviewed_at)}</p>}
            {isAdmin ? (
              <Select label="Set review status" name="reviewStatus" defaultValue={v("clinical_review_status") || "pending"} options={[
                { value: "pending", label: "Pending review" }, { value: "approved", label: "Approved — show clinical sections" }, { value: "changes_requested", label: "Changes requested" },
              ]} hint="Only approve after Dr. Sobti has checked every clinical statement." />
            ) : (
              <p className="text-xs text-muted">Only an admin can approve clinical content. Editing approved clinical text sends it back for review.</p>
            )}
            <TextArea className="mt-4" label="Review notes" name="reviewNote" defaultValue={v("review_note")} rows={4} />
          </Card>

          <Card title="Cover image" description="Only images with a verified licence are shown publicly.">
            <Select name="coverMediaId" label="Image" defaultValue={v("cover_media_id")} options={[{ value: "", label: "None (abstract artwork)" }, ...media.map((m) => ({ value: m.id, label: `${m.alt_text.slice(0, 50)}${m.licence !== "verified" ? " (licence not verified)" : ""}` }))]} />
          </Card>
        </div>
      </form>

      {!isNew && isAdmin && (
        <form action={deleteTreatment} className="mt-8">
          <input type="hidden" name="id" value={id} />
          <SubmitButton variant="danger" confirm="Delete this treatment permanently? Consider archiving instead.">Delete treatment</SubmitButton>
        </form>
      )}
    </>
  );
}
