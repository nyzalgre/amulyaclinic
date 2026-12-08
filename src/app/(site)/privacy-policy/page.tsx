import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({ path: "/privacy-policy", title: "Privacy Policy", description: "How Amulya Clinic collects, uses and protects personal information submitted through this website." });
}

export default function Page() {
  return <LegalPage contentKey="legal.privacy" path="/privacy-policy" />;
}
