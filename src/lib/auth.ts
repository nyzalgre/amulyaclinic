import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { asStaff } from "./db";
import { hasDatabase, hasSupabaseAuth } from "./env";
import { supabaseServer } from "./supabase/server";

export type StaffRole = "admin" | "editor" | "front_desk";
export type Staff = { id: string; email: string; fullName: string; role: StaffRole };

/** Validates the session with Supabase Auth (server-side) and loads the active staff profile. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!hasSupabaseAuth || !hasDatabase) return null;
  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const row = await asStaff(data.user.id, (db) =>
    db.one<{ id: string; email: string; full_name: string; role: StaffRole }>(
      "select id, email, full_name, role from public.staff_profiles where id = $1 and is_active",
      [data.user.id],
    ),
  );
  return row ? { id: row.id, email: row.email, fullName: row.full_name, role: row.role } : null;
});

/** Use at the top of every admin page and server action. */
export async function requireStaff(roles?: StaffRole[]): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  if (roles && !roles.includes(staff.role)) redirect("/admin?denied=1");
  return staff;
}

export const can = {
  manageEnquiries: (r: StaffRole) => r === "admin" || r === "front_desk",
  editContent: (r: StaffRole) => r === "admin" || r === "editor",
  approveClinical: (r: StaffRole) => r === "admin",
  manageSettings: (r: StaffRole) => r === "admin",
  manageUsers: (r: StaffRole) => r === "admin",
};
