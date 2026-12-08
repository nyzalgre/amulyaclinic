import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { Badge, Flash, PageHeader, btn, fmtDateTime } from "@/components/admin/ui";

export const metadata = { title: "Treatments" };

export default async function TreatmentsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const { saved } = await searchParams;
  const rows = await asStaff(staff.id, (db) =>
    db.query(`select t.id, t.slug, t.title, t.status, t.clinical_review_status, t.updated_at, c.name as category
              from public.treatments t left join public.treatment_categories c on c.id = t.category_id order by t.sort_order, t.title`),
  );
  return (
    <>
      <PageHeader
        title="Treatments"
        description="Published treatments appear on the website. Clinical sections (overview, risks, recovery, FAQs) appear only after clinical approval by an admin."
        actions={<Link href="/admin/treatments/new" className={btn.primary}><Plus className="size-4" aria-hidden />New treatment</Link>}
      />
      <Flash saved={saved} />
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[0.75rem] tracking-wide text-muted uppercase">
            <tr><th className="px-4 py-3">Treatment</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Clinical review</th><th className="px-4 py-3">Updated</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3"><Link href={`/admin/treatments/${r.id}`} className="font-semibold hover:underline">{r.title}</Link><br /><span className="text-muted">/treatments/{r.slug}</span></td>
                <td className="px-4 py-3">{r.category ?? "—"}</td>
                <td className="px-4 py-3"><Badge value={r.status} /></td>
                <td className="px-4 py-3"><Badge value={r.clinical_review_status} /></td>
                <td className="px-4 py-3 text-muted">{fmtDateTime(r.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
