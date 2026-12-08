import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { createStaff, updateStaff } from "@/app/admin/actions/settings";
import { Card, Flash, PageHeader, Select, TextInput, fmtDateTime, inputCls } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Staff accounts" };

const roles = [
  { value: "front_desk", label: "Front desk — enquiries only" },
  { value: "editor", label: "Editor — website content (no enquiries)" },
  { value: "admin", label: "Admin — everything, incl. clinical approval" },
];

export default async function UsersAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin"]);
  const sp = await searchParams;
  const rows = await asStaff(staff.id, (db) => db.query("select * from public.staff_profiles order by created_at"));
  return (
    <>
      <PageHeader title="Staff accounts" description="Give each person their own account with the least access they need. Deactivate accounts when staff leave." />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[0.75rem] tracking-wide text-muted uppercase">
            <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Added</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3"><span className="font-semibold">{u.full_name || "—"}</span><br /><span className="text-muted">{u.email}</span></td>
                <td className="px-4 py-3" colSpan={2}>
                  <form action={updateStaff} id={`u-${u.id}`} className="flex flex-wrap items-center gap-4">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="role" defaultValue={u.role} className={`${inputCls} w-auto`} aria-label="Role">
                      {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                    <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={u.is_active} className="size-4" />Active</label>
                  </form>
                </td>
                <td className="px-4 py-3 text-muted">{fmtDateTime(u.created_at)}</td>
                <td className="px-4 py-3"><button form={`u-${u.id}`} className="text-sm font-semibold text-forest-700 hover:underline">Save</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="mt-8" title="Add a staff member" description="Creates a sign-in with a temporary password. Share it securely (not by email) and ask the person to change it.">
        <form action={createStaff} className="grid gap-4 md:grid-cols-2">
          <TextInput label="Full name" name="fullName" required />
          <TextInput label="Email" name="email" type="email" required autoComplete="off" />
          <Select label="Role" name="role" options={roles} defaultValue="front_desk" />
          <TextInput label="Temporary password (min. 12 characters)" name="password" type="password" minLength={12} required autoComplete="new-password" />
          <div><SubmitButton>Create account</SubmitButton></div>
        </form>
      </Card>
    </>
  );
}
