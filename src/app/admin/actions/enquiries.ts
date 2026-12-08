"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { ENQUIRY_STATUSES, kinds, type EnquiryKind } from "@/lib/admin/enquiries";

const schema = z.object({
  kind: z.enum(["appointment", "contact"]),
  id: z.uuid(),
  status: z.enum(ENQUIRY_STATUSES),
  staffNotes: z.string().max(4000).optional(),
});

export async function updateEnquiry(formData: FormData) {
  const staff = await requireStaff(["admin", "front_desk"]);
  const v = schema.parse(Object.fromEntries(formData));
  const { table, path } = kinds[v.kind];
  await asStaff(staff.id, (db) =>
    db.query(`update public.${table} set status = $1::public.enquiry_status, staff_notes = $2, handled_by = $3 where id = $4`, [
      v.status, v.staffNotes?.trim() || null, staff.id, v.id,
    ]),
  );
  revalidatePath(path);
  redirect(`${path}/${v.id}?saved=1`);
}

export async function quickStatus(formData: FormData) {
  const staff = await requireStaff(["admin", "front_desk"]);
  const v = schema.omit({ staffNotes: true }).extend({ back: z.string().startsWith("/admin/").optional() }).parse(Object.fromEntries(formData));
  const { table, path } = kinds[v.kind];
  await asStaff(staff.id, (db) =>
    db.query(`update public.${table} set status = $1::public.enquiry_status, handled_by = $2 where id = $3`, [v.status, staff.id, v.id]),
  );
  revalidatePath(path);
  redirect(v.back ?? path);
}

export async function deleteEnquiry(formData: FormData) {
  const staff = await requireStaff(["admin"]);
  const kind = z.enum(["appointment", "contact"]).parse(formData.get("kind")) as EnquiryKind;
  const id = z.uuid().parse(formData.get("id"));
  const { table, path } = kinds[kind];
  await asStaff(staff.id, (db) => db.query(`delete from public.${table} where id = $1`, [id]));
  revalidatePath(path);
  redirect(`${path}?saved=${encodeURIComponent("Enquiry permanently deleted.")}`);
}

export async function purgeExpired() {
  const staff = await requireStaff(["admin"]);
  const row = await asStaff(staff.id, (db) => db.one<{ n: number }>("select public.purge_expired_enquiries() as n"));
  redirect(`/admin/settings?saved=${encodeURIComponent(`Retention clean-up removed ${row?.n ?? 0} closed or spam enquiries.`)}`);
}
