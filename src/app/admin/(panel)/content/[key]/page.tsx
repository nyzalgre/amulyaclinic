import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { asStaff } from "@/lib/db";
import { saveContent } from "@/app/admin/actions/content";
import { Card, Flash, PageHeader, btn } from "@/components/admin/ui";
import { ContentEditor } from "@/components/admin/editors";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Edit content" };

export default async function EditContent({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const staff = await requireStaff(["admin", "editor"]);
  const [{ key }, sp] = await Promise.all([params, searchParams]);
  if (!/^[a-z0-9_.-]+$/.test(key)) notFound();
  const row = await asStaff(staff.id, (db) => db.one("select key, label, value from public.site_content where key = $1", [key]));
  if (!row) notFound();
  return (
    <>
      <PageHeader title={row.label || row.key} actions={<Link href="/admin/content" className={btn.secondary}>← All content</Link>} />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveContent}>
        <input type="hidden" name="key" value={row.key} />
        <Card description="Fields ending in “(markdown)” support **bold**, lists (- item) and ## headings.">
          <ContentEditor initial={row.value} />
          <div className="mt-6"><SubmitButton>Save content</SubmitButton></div>
        </Card>
      </form>
    </>
  );
}
