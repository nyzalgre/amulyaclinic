import { requireStaff, can } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { addApproval, updateApproval } from "@/app/admin/actions/content";
import { Badge, Card, Flash, PageHeader, TextArea, TextInput, fmtDateTime, inputCls } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Approval items" };

export default async function ApprovalsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const staff = await requireStaff();
  const { saved } = await searchParams;
  const rows = await asStaff(staff.id, (db) =>
    db.query("select a.*, s.full_name as resolver from public.approval_items a left join public.staff_profiles s on s.id = a.resolved_by order by a.status, a.area, a.created_at"),
  );
  const editable = can.editContent(staff.role);
  return (
    <>
      <PageHeader title="Approval items" description="Decisions and confirmations needed from the clinic. Information listed here was intentionally NOT invented on the website." />
      <Flash saved={saved} />
      <div className="space-y-3">
        {rows.map((a) => (
          <Card key={a.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-3xl">
                <p className="text-[0.72rem] font-semibold tracking-wide text-bronze-700 uppercase">{a.area}</p>
                <p className="mt-1 font-semibold">{a.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{a.detail}</p>
                {a.resolution_note && <p className="mt-2 rounded bg-forest-100/60 px-3 py-2 text-sm">Note: {a.resolution_note}</p>}
                {a.resolved_at && <p className="mt-1 text-xs text-muted">Resolved by {a.resolver ?? "staff"} · {fmtDateTime(a.resolved_at)}</p>}
              </div>
              <Badge value={a.status} />
            </div>
            {editable && (
              <form action={updateApproval} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                <input type="hidden" name="id" value={a.id} />
                <input name="note" placeholder="Resolution note (optional)" className={inputCls} aria-label="Resolution note" />
                {a.status === "open"
                  ? <SubmitButton name="action" value="resolve">Mark resolved</SubmitButton>
                  : <SubmitButton name="action" value="reopen" variant="secondary">Reopen</SubmitButton>}
              </form>
            )}
          </Card>
        ))}
      </div>
      {editable && (
        <Card className="mt-8" title="Add an approval item">
          <form action={addApproval} className="grid gap-4 sm:grid-cols-[12rem_1fr]">
            <TextInput label="Area" name="area" required placeholder="Content" />
            <TextInput label="Title" name="title" required />
            <TextArea className="sm:col-span-2" label="Detail" name="detail" rows={2} />
            <div><SubmitButton>Add item</SubmitButton></div>
          </form>
        </Card>
      )}
    </>
  );
}
