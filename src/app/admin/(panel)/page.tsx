import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireStaff, can } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { Badge, Card, Flash, PageHeader, fmtDateTime } from "@/components/admin/ui";

export const metadata = { title: "Overview" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const staff = await requireStaff();
  const { denied } = await searchParams;
  const data = await asStaff(staff.id, async (db) => {
    const enquiries = can.manageEnquiries(staff.role)
      ? {
          stats: await db.one<Record<string, string>>(`
            select
              (select count(*) from public.appointment_enquiries where status = 'new')::text as appt_new,
              (select count(*) from public.appointment_enquiries where created_at > now() - interval '7 days')::text as appt_week,
              (select count(*) from public.appointment_enquiries where created_at > now() - interval '30 days')::text as appt_month,
              (select count(*) from public.contact_enquiries where status = 'new')::text as msg_new,
              (select count(*) from public.appointment_enquiries where status = 'scheduled')::text as appt_sched`),
          latest: await db.query(`select id, reference, full_name, treatment_label, status, created_at from public.appointment_enquiries order by created_at desc limit 6`),
          byTreatment: await db.query(`select coalesce(treatment_label, 'Not specified') as label, count(*)::int as n from public.appointment_enquiries
                                       where created_at > now() - interval '90 days' group by 1 order by 2 desc limit 6`),
          byChannel: await db.query(`select public.enquiry_channel(attribution) as label, count(*)::int as n from (
                                       select attribution from public.appointment_enquiries where created_at > now() - interval '90 days'
                                       union all select attribution from public.contact_enquiries where created_at > now() - interval '90 days') x
                                     group by 1 order by 2 desc limit 8`),
        }
      : null;
    const approvals = await db.query(`select id, area, title from public.approval_items where status = 'open' order by created_at limit 8`);
    const openApprovals = await db.one<{ n: string }>(`select count(*)::text as n from public.approval_items where status = 'open'`);
    const reviews = can.editContent(staff.role)
      ? await db.query(`select 'treatment' as kind, id, title, clinical_review_status as review from public.treatments where clinical_review_status <> 'approved' and status <> 'archived'
                        union all select 'article', id, title, clinical_review_status from public.articles where clinical_review_status <> 'approved' and status <> 'archived'
                        order by title limit 50`)
      : [];
    return { enquiries, approvals, openApprovals: Number(openApprovals?.n ?? 0), reviews };
  });

  const s = data.enquiries?.stats;
  const max = Math.max(1, ...(data.enquiries?.byTreatment.map((b) => b.n) ?? [1]));
  return (
    <>
      <PageHeader title={`Welcome${staff.fullName ? `, ${staff.fullName.split(" ")[0]}` : ""}`} description="A summary of website enquiries and content awaiting attention." />
      <Flash error={denied ? "Your account does not have access to that section." : undefined} />
      {s && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {[
            ["New appointment enquiries", s.appt_new, "/admin/appointments?status=new"],
            ["New contact messages", s.msg_new, "/admin/messages?status=new"],
            ["Scheduled", s.appt_sched, "/admin/appointments?status=scheduled"],
            ["Enquiries · last 7 days", s.appt_week, "/admin/appointments"],
            ["Enquiries · last 30 days", s.appt_month, "/admin/appointments"],
          ].map(([label, n, href]) => (
            <Link key={label} href={href} className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-forest-700">
              <p className="text-[0.78rem] font-semibold text-muted">{label}</p>
              <p className="mt-2 text-3xl font-bold text-forest-950 tabular-nums">{n}</p>
            </Link>
          ))}
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        {data.enquiries && (
          <Card title="Latest appointment enquiries">
            <ul className="divide-y divide-line text-sm">
              {data.enquiries.latest.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-4 py-2.5">
                  <Link href={`/admin/appointments/${e.id}`} className="min-w-0 hover:underline">
                    <span className="font-semibold">{e.full_name}</span>
                    <span className="block truncate text-muted">{e.treatment_label ?? "Not specified"} · {fmtDateTime(e.created_at)}</span>
                  </Link>
                  <Badge value={e.status} />
                </li>
              ))}
              {data.enquiries.latest.length === 0 && <li className="py-6 text-muted">No enquiries yet.</li>}
            </ul>
          </Card>
        )}
        {data.enquiries && (
          <Card title="Enquiries by treatment" description="Last 90 days">
            <ul className="space-y-3 text-sm">
              {data.enquiries.byTreatment.map((b) => (
                <li key={b.label}>
                  <div className="flex justify-between"><span>{b.label}</span><span className="font-semibold tabular-nums">{b.n}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-ivory"><div className="h-2 rounded-full bg-forest-700" style={{ width: `${(b.n / max) * 100}%` }} /></div>
                </li>
              ))}
              {data.enquiries.byTreatment.length === 0 && <li className="text-muted">No data yet.</li>}
            </ul>
          </Card>
        )}
        {data.enquiries && (
          <Card title="Where enquiries come from" description="Last 90 days, appointments and messages. Based on campaign links and the referring site.">
            <ul className="space-y-3 text-sm">
              {data.enquiries.byChannel.map((b) => {
                const top = Math.max(1, ...data.enquiries!.byChannel.map((c) => c.n));
                return (
                  <li key={b.label}>
                    <div className="flex justify-between"><span>{b.label}</span><span className="font-semibold tabular-nums">{b.n}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-ivory"><div className="h-2 rounded-full bg-lagoon" style={{ width: `${(b.n / top) * 100}%` }} /></div>
                  </li>
                );
              })}
              {data.enquiries.byChannel.length === 0 && <li className="text-muted">No data yet.</li>}
            </ul>
            <Link href="/admin/campaign-links" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">Build a tracked link <ArrowRight className="size-4" /></Link>
          </Card>
        )}
        <Card title={`Approval items (${data.openApprovals} open)`} description="Information the clinic must confirm before launch. Nothing here is shown publicly until confirmed.">
          <ul className="divide-y divide-line text-sm">
            {data.approvals.map((a) => (
              <li key={a.id} className="py-2.5"><span className="text-[0.72rem] font-semibold tracking-wide text-bronze-700 uppercase">{a.area}</span><p>{a.title}</p></li>
            ))}
          </ul>
          <Link href="/admin/approvals" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-forest-700 hover:underline">View all <ArrowRight className="size-4" /></Link>
        </Card>
        {data.reviews.length > 0 && (
          <Card title={`Awaiting clinical review (${data.reviews.length})`} description="Clinical sections stay hidden on the website until an admin approves them.">
            <ul className="max-h-80 divide-y divide-line overflow-y-auto text-sm">
              {data.reviews.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/admin/${r.kind === "treatment" ? "treatments" : "articles"}/${r.id}`} className="hover:underline">{r.title}</Link>
                  <Badge value={r.review} />
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
