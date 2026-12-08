import "server-only";
import type { Db } from "@/lib/db";

export type EnquiryKind = "appointment" | "contact";
export const ENQUIRY_STATUSES = ["new", "contacted", "scheduled", "closed", "spam"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const kinds = {
  appointment: { table: "appointment_enquiries", path: "/admin/appointments", title: "Appointment enquiries", singular: "Appointment enquiry" },
  contact: { table: "contact_enquiries", path: "/admin/messages", title: "Contact messages", singular: "Contact message" },
} as const;

export type EnquiryFilters = { q?: string; status?: string; from?: string; to?: string };

/** Builds a parameterised WHERE clause — user input never reaches SQL text. */
export function whereClause(f: EnquiryFilters) {
  const parts: string[] = [];
  const params: unknown[] = [];
  if (f.q?.trim()) {
    params.push(`%${f.q.trim().replace(/[%_\\]/g, (m) => `\\${m}`)}%`);
    parts.push(`(full_name ilike $${params.length} or phone ilike $${params.length} or coalesce(email,'') ilike $${params.length} or reference ilike $${params.length})`);
  }
  if (f.status && (ENQUIRY_STATUSES as readonly string[]).includes(f.status)) {
    params.push(f.status);
    parts.push(`status = $${params.length}::public.enquiry_status`);
  }
  if (f.from && /^\d{4}-\d{2}-\d{2}$/.test(f.from)) {
    params.push(f.from);
    parts.push(`created_at >= ($${params.length}::date at time zone 'Asia/Kolkata')`);
  }
  if (f.to && /^\d{4}-\d{2}-\d{2}$/.test(f.to)) {
    params.push(f.to);
    parts.push(`created_at < (($${params.length}::date + 1) at time zone 'Asia/Kolkata')`);
  }
  return { sql: parts.length ? `where ${parts.join(" and ")}` : "", params };
}

export async function listEnquiries(db: Db, kind: EnquiryKind, f: EnquiryFilters, page: number, perPage = 25) {
  const { table } = kinds[kind];
  const w = whereClause(f);
  const rows = await db.query(
    `select * from public.${table} ${w.sql} order by created_at desc limit ${perPage} offset ${(page - 1) * perPage}`,
    w.params,
  );
  const total = await db.one<{ n: string }>(`select count(*)::text as n from public.${table} ${w.sql}`, w.params);
  return { rows, total: Number(total?.n ?? 0) };
}

/** CSV with spreadsheet formula-injection protection. */
export function toCsv(rows: Record<string, unknown>[], columns: { key: string; label: string }[]) {
  const cell = (v: unknown) => {
    let s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [columns.map((c) => cell(c.label)).join(","), ...rows.map((r) => columns.map((c) => cell(r[c.key])).join(","))].join("\r\n");
}
