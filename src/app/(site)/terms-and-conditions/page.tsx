import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({ path: "/terms-and-conditions", title: "Terms and Conditions", description: "Terms governing the use of the Amulya Clinic website." });
}

export default function Page() {
  return <LegalPage contentKey="legal.terms" path="/terms-and-conditions" />;
}
