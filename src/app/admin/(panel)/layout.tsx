import { requireStaff } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "../actions/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[250px_1fr]">
      <AdminNav role={staff.role} name={staff.fullName || staff.email} signOut={signOut} />
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
