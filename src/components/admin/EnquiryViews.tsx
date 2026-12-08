import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, MessageCircle, Phone } from "lucide-react";
import { asStaff } from "@/lib/db";
import type { Staff } from "@/lib/auth";
import { ENQUIRY_STATUSES, kinds, listEnquiries, type EnquiryKind } from "@/lib/admin/enquiries";
import { deleteEnquiry, quickStatus, updateEnquiry } from "@/app/admin/actions/enquiries";
import { Badge, Card, Flash, PageHeader, Pagination, btn, fmtDate, fmtDateTime, inputCls } from "./ui";
import { SubmitButton } from "./client";

type SP = { q?: string; status?: string; from?: string; to?: string; page?: string; saved?: string };
const TIME = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" } as Record<string, string>;

export async function EnquiryList({ kind, staff, sp }: { kind: EnquiryKind; staff: Staff; sp: SP }) {
  const cfg = kinds[kind];
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total } = await asStaff(staff.id, (db) => listEnquiries(db, kind, sp, page));
  const qs = new URLSearchParams(Object.entries({ q: sp.q, status: sp.status, from: sp.from, to: sp.to }).filter(([, v]) => v) as [string, string][]).toString();
  const back = `${cfg.path}${qs ? `?${qs}` : ""}`;
  return (
    <>
      <PageHeader
        title={cfg.title}
        description="Enquiries are not confirmed appointments. Update the status as you contact each person."
        actions={<a href={`${cfg.path}/export${qs ? `?${qs}` : ""}`} className={btn.secondary}><Download className="size-4" aria-hidden />Export CSV</a>}
      />
      <Flash saved={sp.saved} />
      <form className="mb-6 grid gap-3 rounded-lg border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Search name, phone, email or reference" aria-label="Search" className={inputCls} />
        <select name="status" defaultValue={sp.status ?? ""} aria-label="Status" className={inputCls}>
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="date" name="from" defaultValue={sp.from} aria-label="From date" className={inputCls} />
        <input type="date" name="to" defaultValue={sp.to} aria-label="To date" className={inputCls} />
        <div className="flex gap-2"><button className={btn.primary}>Filter</button>{qs && <Link href={cfg.path} className={btn.secondary}>Clear</Link>}</div>
      </form>
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-ivory/60 text-[0.75rem] tracking-wide text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Received</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Contact</th>
              <th className="px-4 py-3 font-semibold">{kind === "appointment" ? "Treatment / preference" : "Subject"}</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className={r.status === "new" ? "bg-bronze-100/30" : ""}>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{fmtDateTime(r.created_at)}<br /><span className="text-[0.72rem]">{r.reference}</span></td>
                <td className="px-4 py-3 font-semibold"><Link href={`${cfg.path}/${r.id}`} className="hover:underline">{r.full_name}</Link></td>
                <td className="px-4 py-3">{r.phone ?? "—"}<br /><span className="text-muted">{r.email ?? ""}</span></td>
                <td className="px-4 py-3">
                  {kind === "appointment" ? (<>{r.treatment_label ?? "Not specified"}<br /><span className="text-muted">{fmtDate(r.preferred_date)} · {TIME[r.time_preference]}</span></>) : r.subject ?? "—"}
                </td>
                <td className="px-4 py-3"><Badge value={r.status} /></td>
                <td className="px-4 py-3">
                  {r.status === "new" && (
                    <form action={quickStatus}>
                      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="status" value="contacted" /><input type="hidden" name="back" value={back} />
                      <button className="text-[0.8rem] font-semibold text-forest-700 hover:underline">Mark contacted</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No enquiries match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} total={total} perPage={25} base={back} />
    </>
  );
}

function Attribution({ a }: { a: Record<string, string> | null }) {
  const entries = Object.entries(a ?? {});
  if (!entries.length) return <>Direct or unknown</>;
  const label: Record<string, string> = { utm_source: "Source", utm_medium: "Medium", utm_campaign: "Campaign", utm_term: "Keyword", utm_content: "Ad", gclid: "Google Ads click", fbclid: "Meta click", referrer: "Came from", landing: "First page" };
  return (
    <ul className="space-y-0.5">
      {entries.map(([k, v]) => <li key={k}><span className="text-muted">{label[k] ?? k}:</span> {k.endsWith("clid") ? "yes" : v}</li>)}
    </ul>
  );
}

export async function EnquiryDetail({ kind, staff, id, saved }: { kind: EnquiryKind; staff: Staff; id: string; saved?: string }) {
  const cfg = kinds[kind];
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const r = await asStaff(staff.id, (db) => db.one(`select e.*, s.full_name as handler from public.${cfg.table} e left join public.staff_profiles s on s.id = e.handled_by where e.id = $1`, [id]));
  if (!r) notFound();
  const wa = r.phone ? `https://wa.me/${String(r.phone).replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}` : null;
  const rows: [string, React.ReactNode][] = [
    ["Reference", r.reference],
    ["Received", fmtDateTime(r.created_at)],
    ["Name", r.full_name],
    ["Mobile", r.phone ?? "—"],
    ["Email", r.email ?? "—"],
    ...(kind === "appointment"
      ? ([["Treatment of interest", r.treatment_label ?? "Not specified"], ["Preferred date", fmtDate(r.preferred_date)], ["Preferred time", TIME[r.time_preference]]] as [string, React.ReactNode][])
      : ([["Subject", r.subject ?? "—"]] as [string, React.ReactNode][])),
    ["Privacy notice acknowledged", `Yes (version ${r.privacy_notice_version})`],
    ["Submitted from", r.source_page ?? "—"],
    ["Source", <Attribution key="a" a={r.attribution} />],
    ["Last handled by", r.handler ?? "—"],
  ];
  return (
    <>
      <PageHeader
        title={`${cfg.singular} · ${r.reference}`}
        actions={<Link href={cfg.path} className={btn.secondary}>← Back to list</Link>}
      />
      <Flash saved={saved} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <dl className="divide-y divide-line text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[11rem_1fr] gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-medium break-words">{v}</dd></div>
            ))}
          </dl>
          {r.message && (
            <div className="mt-5 rounded-md bg-ivory p-4">
              <p className="text-[0.75rem] font-semibold tracking-wide text-muted uppercase">Message</p>
              <p className="mt-2 text-sm whitespace-pre-wrap">{r.message}</p>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {r.phone && <a href={`tel:${r.phone}`} className={btn.secondary}><Phone className="size-4" aria-hidden />Call</a>}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.secondary}><MessageCircle className="size-4" aria-hidden />WhatsApp</a>}
            {r.email && <a href={`mailto:${r.email}`} className={btn.secondary}>Email</a>}
          </div>
        </Card>
        <div className="space-y-6">
          <Card title="Status & notes" description="Notes are visible to clinic staff only. Avoid recording clinical details here.">
            <form action={updateEnquiry} className="space-y-4">
              <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} />
              <div>
                <label htmlFor="status" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Status</label>
                <select id="status" name="status" defaultValue={r.status} className={inputCls}>
                  {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="staffNotes" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-soft">Staff notes</label>
                <textarea id="staffNotes" name="staffNotes" rows={5} maxLength={4000} defaultValue={r.staff_notes ?? ""} className={inputCls} />
              </div>
              <SubmitButton>Save</SubmitButton>
            </form>
          </Card>
          {staff.role === "admin" && (
            <Card title="Delete" description="Permanently removes this enquiry (for erasure requests). This cannot be undone.">
              <form action={deleteEnquiry}>
                <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={r.id} />
                <SubmitButton variant="danger" confirm="Permanently delete this enquiry? This cannot be undone.">Delete permanently</SubmitButton>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
