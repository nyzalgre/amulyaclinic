import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { Badge, Flash, PageHeader, btn, fmtDate } from "@/components/admin/ui";

export const metadata = { title: "Articles" };

export default async function ArticlesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const { saved } = await searchParams;
  const rows = await asStaff(staff.id, (db) => db.query("select id, slug, title, status, clinical_review_status, published_at from public.articles order by published_at desc nulls first"));
  return (
    <>
      <PageHeader
        title="Articles"
        description="An article appears on the website only when it is Published AND clinically approved."
        actions={<Link href="/admin/articles/new" className={btn.primary}><Plus className="size-4" aria-hidden />New article</Link>}
      />
      <Flash saved={saved} />
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[0.75rem] tracking-wide text-muted uppercase">
            <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Clinical review</th><th className="px-4 py-3">Publish date</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3"><Link href={`/admin/articles/${r.id}`} className="font-semibold hover:underline">{r.title}</Link></td>
                <td className="px-4 py-3"><Badge value={r.status} /></td>
                <td className="px-4 py-3"><Badge value={r.clinical_review_status} /></td>
                <td className="px-4 py-3 text-muted">{fmtDate(r.published_at)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-muted">No articles yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
