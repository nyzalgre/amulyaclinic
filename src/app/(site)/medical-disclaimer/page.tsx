import { LegalPage } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({ path: "/medical-disclaimer", title: "Medical Disclaimer", description: "The information on the Amulya Clinic website is general and is not medical advice." });
}

export default function Page() {
  return <LegalPage contentKey="legal.disclaimer" path="/medical-disclaimer" />;
}
