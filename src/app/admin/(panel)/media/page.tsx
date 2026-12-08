import Image from "next/image";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { deleteMedia, updateMedia, uploadMedia } from "@/app/admin/actions/settings";
import { Badge, Card, Flash, PageHeader, Select, TextArea, TextInput, inputCls } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Media library" };

const licenceOptions = [
  { value: "pending", label: "Licence not yet confirmed (hidden publicly)" },
  { value: "verified", label: "Owned by the clinic / licence confirmed" },
  { value: "not_cleared", label: "Not cleared — do not use" },
];

export default async function MediaAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const sp = await searchParams;
  const rows = await asStaff(staff.id, (db) => db.query("select * from public.media order by created_at desc"));
  return (
    <>
      <PageHeader title="Media library" description="Upload real clinic photography only. Do not upload patient photographs, before/after images or AI-generated images of people." />
      <Flash saved={sp.saved} error={sp.error} />
      <Card title="Upload an image" description="JPEG, PNG, WebP or AVIF up to 8 MB. The file type is checked on the server.">
        <form action={uploadMedia} className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="file" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Image file</label>
            <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required className={inputCls} />
          </div>
          <TextInput label="Alt text (describe the image)" name="alt" required minLength={3} maxLength={300} />
          <Select label="Licence" name="licence" options={licenceOptions} defaultValue="pending" />
          <Select label="Source" name="source" defaultValue="clinic_upload" options={[
            { value: "clinic_upload", label: "Original photograph supplied by the clinic" },
            { value: "ai_assisted", label: "AI-assisted edit (e.g. background removed)" },
          ]} />
          <TextArea className="lg:col-span-2" label="Provenance note" name="provenance" rows={2} hint="Required for AI-assisted images: describe exactly what was changed." />
          <div><SubmitButton>Upload</SubmitButton></div>
        </form>
      </Card>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((m) => (
          <li key={m.id} className="overflow-hidden rounded-lg border border-line bg-white">
            <div className="relative aspect-[4/3] bg-ivory">
              <Image src={m.public_url} alt={m.alt_text} fill sizes="(min-width:1280px) 30vw, 50vw" className="object-contain" unoptimized={!m.public_url.startsWith("/")} />
            </div>
            <form action={updateMedia} className="space-y-3 p-4">
              <input type="hidden" name="id" value={m.id} />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <Badge value={m.licence} />
                <Badge value={m.source} label={m.source === "ai_assisted" ? "AI-assisted" : m.source === "original_site" ? "From old website" : "Clinic upload"} />
                <span>{m.width}×{m.height}</span>
              </div>
              <TextInput label="Alt text" name="alt" defaultValue={m.alt_text} required />
              <Select label="Licence" name="licence" defaultValue={m.licence} options={licenceOptions} />
              <TextArea label="Provenance" name="provenance" defaultValue={m.provenance_note ?? ""} rows={2} />
              <div className="flex items-center justify-between gap-2">
                <SubmitButton variant="secondary">Save</SubmitButton>
                <code className="truncate text-[0.7rem] text-muted" title={m.public_url}>{m.storage_path ? "uploaded" : m.public_url}</code>
              </div>
            </form>
            {m.storage_path && (
              <form action={deleteMedia} className="border-t border-line px-4 py-3">
                <input type="hidden" name="id" value={m.id} />
                <SubmitButton variant="danger" confirm="Delete this image? Pages using it will fall back to abstract artwork.">Delete</SubmitButton>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
