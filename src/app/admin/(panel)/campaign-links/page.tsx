import { requireStaff } from "@/lib/auth";
import { getTreatments } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { guides } from "@/content/guides";
import { PageHeader } from "@/components/admin/ui";
import { CampaignLinkBuilder } from "@/components/admin/CampaignLinkBuilder";

export const metadata = { title: "Campaign links" };

export default async function CampaignLinksPage() {
  await requireStaff(["admin", "editor", "front_desk"]);
  const treatments = await getTreatments();
  const pages = [
    { path: "/", label: "Home page" },
    { path: "/book-appointment", label: "Book a consultation" },
    { path: "/treatments", label: "All treatments" },
    { path: "/dr-charanjeev-sobti", label: "Dr. Sobti's profile" },
    { path: "/contact", label: "Contact and directions" },
    { path: "/guides", label: "Patient guides" },
    ...guides.map((g) => ({ path: `/guides/${g.slug}`, label: `Guide: ${g.title}` })),
    ...treatments.map((t) => ({ path: `/treatments/${t.slug}`, label: `Treatment: ${t.title}` })),
  ];
  return (
    <>
      <PageHeader
        title="Campaign links and QR codes"
        description="Make a tracked link for Instagram, WhatsApp, Google Business Profile, ads or print. Enquiries that arrive through it show the source on the dashboard and in each enquiry."
      />
      <CampaignLinkBuilder siteUrl={siteUrl} pages={pages} />
    </>
  );
}
