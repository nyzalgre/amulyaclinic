-- Amulya Clinic — Row Level Security, grants and public views.
-- Principle: anon can only read curated public views + public copy. Enquiries are
-- written by the Next.js server with a privileged connection after validation,
-- spam checks and rate limiting; anon has no access to enquiry tables at all.

do $$
declare t text;
begin
  foreach t in array array['staff_profiles','media','treatment_categories','treatments','articles',
    'appointment_enquiries','contact_enquiries','clinic_settings','doctor_profile','site_content',
    'seo_overrides','approval_items','audit_log','rate_limit_hits']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

revoke execute on function public.consume_rate_limit(text, int, int) from public, anon, authenticated;
revoke execute on function public.purge_expired_enquiries() from public, anon;
grant execute on function public.purge_expired_enquiries() to authenticated;
grant execute on function public.has_role(public.staff_role[]) to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.current_staff_role() to authenticated;

-- ── staff_profiles
grant select, update on public.staff_profiles to authenticated;
grant insert, delete on public.staff_profiles to authenticated;
create policy staff_read_self_or_admin on public.staff_profiles for select to authenticated
  using (id = auth.uid() or public.has_role('admin'));
create policy staff_admin_write on public.staff_profiles for all to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ── media (public metadata is fine to read; writes by content staff)
grant select on public.media to anon, authenticated;
grant insert, update, delete on public.media to authenticated;
create policy media_public_read on public.media for select to anon, authenticated using (true);
create policy media_editor_write on public.media for all to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));

-- ── categories
grant select on public.treatment_categories to anon, authenticated;
grant insert, update, delete on public.treatment_categories to authenticated;
create policy categories_public_read on public.treatment_categories for select to anon, authenticated using (true);
create policy categories_editor_write on public.treatment_categories for all to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));

-- ── treatments / articles: base tables are staff-only; public reads go through views
grant select, insert, update, delete on public.treatments, public.articles to authenticated;
create policy treatments_staff_read on public.treatments for select to authenticated using (public.is_staff());
create policy treatments_editor_insert on public.treatments for insert to authenticated with check (public.has_role('admin', 'editor'));
create policy treatments_editor_update on public.treatments for update to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));
create policy treatments_admin_delete on public.treatments for delete to authenticated using (public.has_role('admin'));
create policy articles_staff_read on public.articles for select to authenticated using (public.is_staff());
create policy articles_editor_insert on public.articles for insert to authenticated with check (public.has_role('admin', 'editor'));
create policy articles_editor_update on public.articles for update to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));
create policy articles_admin_delete on public.articles for delete to authenticated using (public.has_role('admin'));

-- ── enquiries: staff only (front desk + admin manage; editors have no access to patient contact data)
grant select, update, delete on public.appointment_enquiries, public.contact_enquiries to authenticated;
create policy appt_read on public.appointment_enquiries for select to authenticated using (public.has_role('admin', 'front_desk'));
create policy appt_update on public.appointment_enquiries for update to authenticated
  using (public.has_role('admin', 'front_desk')) with check (public.has_role('admin', 'front_desk'));
create policy appt_delete on public.appointment_enquiries for delete to authenticated using (public.has_role('admin'));
create policy contact_read on public.contact_enquiries for select to authenticated using (public.has_role('admin', 'front_desk'));
create policy contact_update on public.contact_enquiries for update to authenticated
  using (public.has_role('admin', 'front_desk')) with check (public.has_role('admin', 'front_desk'));
create policy contact_delete on public.contact_enquiries for delete to authenticated using (public.has_role('admin'));

-- ── settings / doctor profile: staff read, admin write; public via views
grant select, update on public.clinic_settings, public.doctor_profile to authenticated;
create policy settings_staff_read on public.clinic_settings for select to authenticated using (public.is_staff());
create policy settings_admin_write on public.clinic_settings for update to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));
create policy doctor_staff_read on public.doctor_profile for select to authenticated using (public.is_staff());
create policy doctor_write on public.doctor_profile for update to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));

-- ── site copy & SEO overrides: public read, content staff write
grant select on public.site_content, public.seo_overrides to anon, authenticated;
grant insert, update, delete on public.site_content, public.seo_overrides to authenticated;
create policy content_public_read on public.site_content for select to anon, authenticated using (true);
create policy content_editor_write on public.site_content for all to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));
create policy seo_public_read on public.seo_overrides for select to anon, authenticated using (true);
create policy seo_editor_write on public.seo_overrides for all to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));

-- ── approvals & audit
grant select, insert, update on public.approval_items to authenticated;
create policy approvals_staff_read on public.approval_items for select to authenticated using (public.is_staff());
create policy approvals_staff_write on public.approval_items for insert to authenticated with check (public.has_role('admin', 'editor'));
create policy approvals_staff_update on public.approval_items for update to authenticated
  using (public.has_role('admin', 'editor')) with check (public.has_role('admin', 'editor'));
grant select on public.audit_log to authenticated;
create policy audit_admin_read on public.audit_log for select to authenticated using (public.has_role('admin'));
-- rate_limit_hits: no grants at all (function access only)

-- ─────────────────────────── Public views ───────────────────────────
-- Views run with the owner's rights (postgres) and expose only published,
-- verified content. Clinical text is masked until clinically approved.
create view public.public_treatments with (security_barrier = true) as
select t.id, t.slug, t.legacy_slugs, t.title, t.summary, t.consultation, t.sort_order, t.updated_at,
       t.seo_title, t.seo_description,
       c.slug as category_slug, c.name as category_name,
       m.public_url as cover_url, m.alt_text as cover_alt, m.width as cover_width, m.height as cover_height,
       (t.clinical_review_status = 'approved') as clinically_approved,
       case when t.clinical_review_status = 'approved' then t.intro end as intro,
       case when t.clinical_review_status = 'approved' then t.involves end as involves,
       case when t.clinical_review_status = 'approved' then t.suitability end as suitability,
       case when t.clinical_review_status = 'approved' then t.procedure_overview end as procedure_overview,
       case when t.clinical_review_status = 'approved' then t.benefits end as benefits,
       case when t.clinical_review_status = 'approved' then t.risks end as risks,
       case when t.clinical_review_status = 'approved' then t.recovery end as recovery,
       case when t.clinical_review_status = 'approved' then t.faqs else '[]'::jsonb end as faqs
from public.treatments t
left join public.treatment_categories c on c.id = t.category_id
left join public.media m on m.id = t.cover_media_id and m.licence = 'verified'
where t.status = 'published';

create view public.public_articles with (security_barrier = true) as
select a.id, a.slug, a.legacy_slugs, a.title, a.excerpt, a.body_md, a.author_name, a.related_treatment_slugs,
       a.published_at, a.updated_at, a.seo_title, a.seo_description,
       m.public_url as cover_url, m.alt_text as cover_alt, m.width as cover_width, m.height as cover_height
from public.articles a
left join public.media m on m.id = a.cover_media_id and m.licence = 'verified'
where a.status = 'published' and a.clinical_review_status = 'approved' and a.published_at <= now();

create view public.public_clinic_settings as
select clinic_name, tagline, phone_display, phone_e164, whatsapp_number, whatsapp_greeting, email,
       address_line1, address_line2, locality, city, state, postal_code, country, maps_url,
       opening_hours, social_links, updated_at
from public.clinic_settings where id = 1;

-- Only items the clinic has marked verified are ever exposed publicly.
create view public.public_doctor_profile as
select d.full_name, d.display_title, d.short_bio, d.long_bio_md,
       coalesce((select jsonb_agg(q) from jsonb_array_elements(d.qualifications) q where (q ->> 'verified')::boolean), '[]'::jsonb) as qualifications,
       case when d.experience_verified then d.experience_statement end as experience_statement,
       coalesce((select jsonb_agg(x) from jsonb_array_elements(d.memberships) x where (x ->> 'verified')::boolean), '[]'::jsonb) as memberships,
       coalesce((select jsonb_agg(x) from jsonb_array_elements(d.affiliations) x where (x ->> 'verified')::boolean), '[]'::jsonb) as affiliations,
       case when d.registration_verified then d.registration_number end as registration_number,
       case when d.registration_verified then d.registration_council end as registration_council,
       m.public_url as portrait_url, m.alt_text as portrait_alt, d.updated_at
from public.doctor_profile d
left join public.media m on m.id = d.portrait_media_id
where d.id = 1;

grant select on public.public_treatments, public.public_articles, public.public_clinic_settings,
                public.public_doctor_profile to anon, authenticated;

-- ─────────────────────────── Storage ───────────────────────────
-- Public "media" bucket for website imagery. Uploads are restricted to content staff,
-- 8 MB, and raster image types (SVG intentionally excluded: it can carry scripts).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy media_bucket_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy media_bucket_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.has_role('admin', 'editor'));
create policy media_bucket_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.has_role('admin', 'editor'));
create policy media_bucket_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.has_role('admin', 'editor'));
