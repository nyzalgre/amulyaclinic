import { requireStaff } from "@/lib/auth";
import { EnquiryList } from "@/components/admin/EnquiryViews";

export const metadata = { title: "Appointment enquiries" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const staff = await requireStaff(["admin", "front_desk"]);
  return <EnquiryList kind="appointment" staff={staff} sp={await searchParams} />;
}
