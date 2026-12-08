import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { PageHeader, fmtDateTime } from "@/components/admin/ui";

export const metadata = { title: "Activity log" };

export default async function AuditAdmin() {
  const staff = await requireStaff(["admin"]);
  const rows = await asStaff(staff.id, (db) =>
    db.query(`select l.*, s.full_name, s.email from public.audit_log l left join public.staff_profiles s on s.id = l.actor order by l.created_at desc limit 300`),
  );
  return (
    <>
      <PageHeader title="Activity log" description="The latest 300 changes. Entries record who changed what — never the content of patient enquiries." />
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[0.75rem] tracking-wide text-muted uppercase">
            <tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Record</th><th className="px-4 py-3">Detail</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 whitespace-nowrap text-muted">{fmtDateTime(r.created_at)}</td>
                <td className="px-4 py-2.5">{r.full_name || r.email || (r.actor ? r.actor.slice(0, 8) : "Website / system")}</td>
                <td className="px-4 py-2.5 capitalize">{r.action}</td>
                <td className="px-4 py-2.5">{r.entity.replace(/_/g, " ")}</td>
                <td className="px-4 py-2.5 font-mono text-[0.75rem] text-muted">{Object.keys(r.detail).length ? JSON.stringify(r.detail) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
