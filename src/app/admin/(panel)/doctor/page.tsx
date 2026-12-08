import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { saveDoctor } from "@/app/admin/actions/settings";
import { Card, Flash, PageHeader, Select, TextArea, TextInput } from "@/components/admin/ui";
import { MarkdownField, Repeater } from "@/components/admin/editors";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Doctor profile" };

type Item = { label: string; detail?: string; verified: boolean };

export default async function DoctorAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const sp = await searchParams;
  const { d, media } = await asStaff(staff.id, async (db) => ({
    d: await db.one("select * from public.doctor_profile where id = 1"),
    media: await db.query("select id, alt_text from public.media where licence = 'verified' order by created_at desc"),
  }));
  if (!d) return <p>Doctor profile row is missing — run the seed (see docs/ADMIN_SETUP.md).</p>;
  const isAdmin = staff.role === "admin";
  const rows = (list: Item[], p: string) => list.map((x) => ({ [`${p}_label`]: x.label, [`${p}_detail`]: x.detail ?? "", verified: x.verified }));
  return (
    <>
      <PageHeader title="Doctor profile" description="Qualifications, memberships, affiliations, experience and registration appear on the website only when marked as verified by an admin." />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveDoctor} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Profile">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Full name" name="fullName" defaultValue={d.full_name} required />
              <TextInput label="Title shown on website" name="displayTitle" defaultValue={d.display_title} />
            </div>
            <TextArea className="mt-4" label="Short bio" name="shortBio" defaultValue={d.short_bio} rows={3} maxLength={600} />
            <div className="mt-4"><MarkdownField name="longBioMd" label="Full profile (markdown)" defaultValue={d.long_bio_md} rows={10} /></div>
          </Card>
          {[
            { title: "Qualifications", p: "qual", list: d.qualifications as Item[] },
            { title: "Professional memberships", p: "mem", list: d.memberships as Item[] },
            { title: "Hospital affiliations", p: "aff", list: d.affiliations as Item[] },
          ].map((g) => (
            <Card key={g.p} title={g.title} description={isAdmin ? "Tick “Verified” only after seeing documentary evidence." : "Only an admin can mark items as verified."}>
              <Repeater
                fields={[{ name: `${g.p}_label`, label: "Name" }, { name: `${g.p}_detail`, label: "Institution / detail" }]}
                initial={rows(g.list, g.p)}
                addLabel={`Add ${g.title.toLowerCase().replace(/s$/, "")}`}
                checkboxName={`${g.p}_verified`}
                checkboxLabel="Verified — show on website"
              />
            </Card>
          ))}
        </div>
        <div className="space-y-6">
          <Card title="Save">
            <SubmitButton>Save profile</SubmitButton>
          </Card>
          <Card title="Experience">
            <TextInput label="Experience statement" name="experienceStatement" defaultValue={d.experience_statement ?? ""} hint="e.g. “Over 25 years in plastic and reconstructive surgery”" />
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="experienceVerified" defaultChecked={d.experience_verified} disabled={!isAdmin} className="size-4" />Verified — show on website</label>
          </Card>
          <Card title="Medical registration">
            <TextInput label="Registration number" name="registrationNumber" defaultValue={d.registration_number ?? ""} />
            <TextInput className="mt-4" label="Council" name="registrationCouncil" defaultValue={d.registration_council ?? ""} hint="e.g. Delhi Medical Council" />
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="registrationVerified" defaultChecked={d.registration_verified} disabled={!isAdmin} className="size-4" />Verified — show on website</label>
          </Card>
          <Card title="Portrait">
            <Select label="Portrait image" name="portraitMediaId" defaultValue={d.portrait_media_id ?? ""} options={[{ value: "", label: "— Keep current —" }, ...media.map((m) => ({ value: m.id, label: m.alt_text.slice(0, 60) }))]} />
          </Card>
        </div>
      </form>
    </>
  );
}
