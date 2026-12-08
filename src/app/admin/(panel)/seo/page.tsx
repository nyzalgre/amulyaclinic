import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { deleteSeo, saveSeo } from "@/app/admin/actions/content";
import { Card, Flash, PageHeader, TextArea, TextInput } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "SEO" };

const pages = ["/", "/treatments", "/about", "/dr-charanjeev-sobti", "/guides", "/articles", "/book-appointment", "/contact", "/faqs", "/privacy-policy", "/terms-and-conditions", "/medical-disclaimer", "/image-credits"];

export default async function SeoAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const sp = await searchParams;
  const rows = await asStaff(staff.id, (db) => db.query("select * from public.seo_overrides order by path"));
  const byPath = new Map(rows.map((r) => [r.path, r]));
  const allPaths = [...new Set([...pages, ...rows.map((r) => r.path)])];
  return (
    <>
      <PageHeader title="SEO titles & descriptions" description="Override the title and description search engines show for any page. Treatment and article SEO fields are edited on their own pages. Leave blank to use the defaults." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="space-y-4">
        {allPaths.map((p) => {
          const r = byPath.get(p);
          return (
            <Card key={p}>
              <form action={saveSeo} className="grid gap-4 lg:grid-cols-[12rem_1fr_1.4fr_auto] lg:items-end">
                <input type="hidden" name="path" value={p} />
                <p className="font-mono text-sm font-semibold">{p}</p>
                <TextInput label="Title" name="title" defaultValue={r?.title ?? ""} maxLength={70} />
                <TextArea label="Description" name="description" defaultValue={r?.description ?? ""} maxLength={170} rows={2} />
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="noindex" defaultChecked={r?.noindex} />Hide from search</label>
                  <SubmitButton variant="secondary">Save</SubmitButton>
                </div>
              </form>
              {r && (
                <form action={deleteSeo} className="mt-2"><input type="hidden" name="path" value={p} /><button className="text-xs text-muted hover:text-danger">Reset to default</button></form>
              )}
            </Card>
          );
        })}
        <Card title="Add an override for another path">
          <form action={saveSeo} className="grid gap-4 lg:grid-cols-[12rem_1fr_1.4fr_auto] lg:items-end">
            <TextInput label="Path" name="path" placeholder="/treatments/rhinoplasty" required />
            <TextInput label="Title" name="title" maxLength={70} />
            <TextArea label="Description" name="description" maxLength={170} rows={2} />
            <SubmitButton variant="secondary">Add</SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
