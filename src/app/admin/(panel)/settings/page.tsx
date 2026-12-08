import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { saveSettings } from "@/app/admin/actions/settings";
import { purgeExpired } from "@/app/admin/actions/enquiries";
import { Card, Flash, PageHeader, TextArea, TextInput } from "@/components/admin/ui";
import { Repeater } from "@/components/admin/editors";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Clinic settings" };

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin"]);
  const sp = await searchParams;
  const s = await asStaff(staff.id, (db) => db.one("select * from public.clinic_settings where id = 1"));
  if (!s) return <p>Clinic settings row is missing — run the seed.</p>;
  return (
    <>
      <PageHeader title="Clinic settings" description="Contact details shown across the website, the WhatsApp greeting, notification recipients and data retention." />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveSettings} className="grid gap-6 xl:grid-cols-2">
        <Card title="Clinic">
          <div className="grid gap-4">
            <TextInput label="Clinic name" name="clinicName" defaultValue={s.clinic_name} required />
            <TextInput label="Tagline" name="tagline" defaultValue={s.tagline} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Phone (as displayed)" name="phoneDisplay" defaultValue={s.phone_display} required />
              <TextInput label="Phone (international, for links)" name="phoneE164" defaultValue={s.phone_e164} required />
              <TextInput label="WhatsApp number (digits)" name="whatsappNumber" defaultValue={s.whatsapp_number} required />
              <TextInput label="Email" name="email" type="email" defaultValue={s.email} required />
            </div>
            <TextArea label="WhatsApp greeting" name="whatsappGreeting" defaultValue={s.whatsapp_greeting} rows={2} hint="Pre-filled message. Must not contain health information." />
          </div>
        </Card>
        <Card title="Address">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput className="sm:col-span-2" label="Address line 1" name="addressLine1" defaultValue={s.address_line1} required />
            <TextInput className="sm:col-span-2" label="Address line 2" name="addressLine2" defaultValue={s.address_line2} />
            <TextInput label="Locality" name="locality" defaultValue={s.locality} />
            <TextInput label="City" name="city" defaultValue={s.city} required />
            <TextInput label="State" name="state" defaultValue={s.state} required />
            <TextInput label="PIN code" name="postalCode" defaultValue={s.postal_code} required />
            <TextInput className="sm:col-span-2" label="Google Maps link" name="mapsUrl" type="url" defaultValue={s.maps_url} required />
          </div>
        </Card>
        <Card title="Consultation timings" description="Leave empty until confirmed — the website then asks visitors to call.">
          <Repeater fields={[{ name: "hours_days", label: "Days", placeholder: "Monday – Saturday" }, { name: "hours_hours", label: "Hours", placeholder: "10:00 am – 6:00 pm" }]}
            initial={((s.opening_hours as { days: string; hours: string }[]) ?? []).map((h) => ({ hours_days: h.days, hours_hours: h.hours }))} addLabel="Add timings" />
        </Card>
        <Card title="Social links">
          <Repeater fields={[{ name: "social_label", label: "Label" }, { name: "social_url", label: "URL (https://…)" }]}
            initial={((s.social_links as { label: string; url: string }[]) ?? []).map((x) => ({ social_label: x.label, social_url: x.url }))} addLabel="Add link" />
        </Card>
        <Card title="Enquiry notifications & retention">
          <TextArea label="Notify these email addresses about new enquiries" name="notificationEmails" defaultValue={(s.notification_emails as string[]).join(", ")} rows={2} hint="Separate with commas. Requires EMAIL_PROVIDER to be configured on the server." />
          <TextInput className="mt-4" label="Delete closed/spam enquiries after (days)" name="retentionDays" type="number" min={30} max={3650} defaultValue={String(s.enquiry_retention_days)} />
        </Card>
        <div className="xl:col-span-2"><SubmitButton>Save settings</SubmitButton></div>
      </form>
      <Card className="mt-8" title="Run retention clean-up now" description="Permanently deletes closed and spam enquiries older than the retention period. Schedule this daily with pg_cron in production (see docs/DEPLOYMENT.md).">
        <form action={purgeExpired}><SubmitButton variant="danger" confirm="Permanently delete expired closed/spam enquiries?">Run clean-up</SubmitButton></form>
      </Card>
    </>
  );
}
