import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { PageHeader, fmtDateTime } from "@/components/admin/ui";

export const metadata = { title: "Website content" };

export default async function ContentAdmin() {
  const staff = await requireStaff(["admin", "editor"]);
  const rows = await asStaff(staff.id, (db) => db.query("select key, label, updated_at from public.site_content order by key"));
  return (
    <>
      <PageHeader title="Website content" description="Edit the text of the homepage, About page, FAQs and legal pages. Changes go live within moments of saving." />
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {rows.map((r) => (
          <li key={r.key}>
            <Link href={`/admin/content/${r.key}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-ivory/60">
              <span className="font-semibold">{r.label || r.key}</span>
              <span className="text-xs text-muted">Updated {fmtDateTime(r.updated_at)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
