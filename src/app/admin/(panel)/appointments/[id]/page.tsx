import { requireStaff } from "@/lib/auth";
import { EnquiryDetail } from "@/components/admin/EnquiryViews";

export const metadata = { title: "Appointment enquiries" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const staff = await requireStaff(["admin", "front_desk"]);
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  return <EnquiryDetail kind="appointment" staff={staff} id={id} saved={saved} />;
}
