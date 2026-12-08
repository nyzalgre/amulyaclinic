import { getCategories, getClinic, getTreatments } from "@/lib/data/public";
import { HeaderClient } from "./HeaderClient";

export async function Header() {
  const [clinic, categories, treatments] = await Promise.all([getClinic(), getCategories(), getTreatments()]);
  const groups = categories
    .map((c) => ({ slug: c.slug, name: c.name, items: treatments.filter((t) => t.categorySlug === c.slug).map((t) => ({ slug: t.slug, title: t.title })) }))
    .filter((g) => g.items.length);
  return <HeaderClient groups={groups} phoneDisplay={clinic.phoneDisplay} phoneE164={clinic.phoneE164} />;
}
