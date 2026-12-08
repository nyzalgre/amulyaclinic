import { NextResponse, type NextRequest } from "next/server";
import { getStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { kinds, toCsv, whereClause } from "@/lib/admin/enquiries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const staff = await getStaff();
  if (!staff || !["admin", "front_desk"].includes(staff.role)) return new NextResponse("Forbidden", { status: 403 });
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const w = whereClause(sp);
  const rows = await asStaff(staff.id, (db) => db.query(`select *, public.enquiry_channel(attribution) as channel, attribution->>'utm_campaign' as campaign from public.${kinds.appointment.table} ${w.sql} order by created_at desc limit 5000`, w.params));
  const columns = [
    { key: "reference", label: "Reference" }, { key: "created_at", label: "Received (UTC)" }, { key: "full_name", label: "Name" },
    { key: "phone", label: "Mobile" }, { key: "email", label: "Email" }, { key: "treatment_label", label: "Treatment" },
    { key: "preferred_date", label: "Preferred date" }, { key: "time_preference", label: "Preferred time" }, { key: "message", label: "Message" },
    { key: "channel", label: "Channel" }, { key: "campaign", label: "Campaign" }, { key: "source_page", label: "Form page" },
    { key: "status", label: "Status" }, { key: "staff_notes", label: "Staff notes" },
  ];
  const csv = "﻿" + toCsv(rows, columns);
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="amulya-appointments-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
