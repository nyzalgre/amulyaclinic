-- Amulya Clinic — core schema
-- Target: Supabase Postgres 15+. Uses auth.users / auth.uid() provided by Supabase Auth.
-- All tables have RLS enabled. The anon role gets NO direct table access except
-- read-only views/tables that contain public, verified content.

-- ─────────────────────────── Types ───────────────────────────
create type public.staff_role as enum ('admin', 'editor', 'front_desk');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.review_status as enum ('pending', 'approved', 'changes_requested');
create type public.enquiry_status as enum ('new', 'contacted', 'scheduled', 'closed', 'spam');
create type public.time_preference as enum ('morning', 'afternoon', 'evening', 'any');
create type public.media_source as enum ('original_site', 'clinic_upload', 'ai_assisted');
create type public.licence_status as enum ('verified', 'pending', 'not_cleared');
create type public.approval_status as enum ('open', 'resolved');

-- ─────────────────────────── Helpers ───────────────────────────
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace function public.short_reference(prefix text) returns text
language sql volatile as $$
  select prefix || '-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-' ||
         upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
$$;

-- ─────────────────────────── Staff ───────────────────────────
create table public.staff_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role public.staff_role not null default 'front_desk',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger staff_profiles_updated before update on public.staff_profiles
  for each row execute function public.set_updated_at();

create or replace function public.current_staff_role() returns public.staff_role
language sql stable security definer set search_path = public as $$
  select role from public.staff_profiles where id = auth.uid() and is_active
$$;

create or replace function public.has_role(variadic roles public.staff_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_staff_role() = any (roles), false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.current_staff_role() is not null
$$;

-- ─────────────────────────── Media ───────────────────────────
create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text unique,               -- path inside the "media" bucket, null for bundled /public assets
  public_url text not null,
  alt_text text not null default '',
  caption text,
  width int check (width is null or width > 0),
  height int check (height is null or height > 0),
  mime_type text not null,
  bytes int check (bytes is null or bytes >= 0),
  source public.media_source not null default 'clinic_upload',
  licence public.licence_status not null default 'pending',
  provenance_note text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger media_updated before update on public.media
  for each row execute function public.set_updated_at();

-- ─────────────────────────── Treatments ───────────────────────────
create table public.treatment_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  sort_order int not null default 0
);

create table public.treatments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  legacy_slugs text[] not null default '{}',
  category_id uuid references public.treatment_categories (id) on delete set null,
  title text not null,
  summary text not null default '',          -- neutral one-line description (non-clinical)
  -- clinical sections: shown publicly ONLY when clinical_review_status = 'approved'
  intro text not null default '',
  involves text not null default '',
  suitability text not null default '',
  procedure_overview text not null default '',
  benefits text not null default '',
  risks text not null default '',
  recovery text not null default '',
  faqs jsonb not null default '[]'::jsonb check (jsonb_typeof(faqs) = 'array'),
  -- non-clinical clinic process (can be shown without clinical sign-off)
  consultation text not null default '',
  cover_media_id uuid references public.media (id) on delete set null,
  status public.content_status not null default 'draft',
  clinical_review_status public.review_status not null default 'pending',
  review_note text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  seo_title text,
  seo_description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index treatments_status_idx on public.treatments (status, sort_order);
create trigger treatments_updated before update on public.treatments
  for each row execute function public.set_updated_at();

-- ─────────────────────────── Articles ───────────────────────────
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  legacy_slugs text[] not null default '{}',
  title text not null,
  excerpt text not null default '',
  body_md text not null default '',
  author_name text not null default 'Dr. Charanjeev Sobti',
  related_treatment_slugs text[] not null default '{}',
  cover_media_id uuid references public.media (id) on delete set null,
  status public.content_status not null default 'draft',
  clinical_review_status public.review_status not null default 'pending',
  review_note text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create index articles_status_idx on public.articles (status, published_at desc);
create trigger articles_updated before update on public.articles
  for each row execute function public.set_updated_at();

-- Clinical sign-off guard: only admins may approve; editing clinical text resets approval.
create or replace function public.guard_clinical_review() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  clinical_changed boolean := false;
begin
  if tg_table_name = 'treatments' then
    clinical_changed := tg_op = 'UPDATE' and (
      new.intro is distinct from old.intro or new.involves is distinct from old.involves or
      new.suitability is distinct from old.suitability or new.procedure_overview is distinct from old.procedure_overview or
      new.benefits is distinct from old.benefits or new.risks is distinct from old.risks or
      new.recovery is distinct from old.recovery or new.faqs is distinct from old.faqs);
  else
    clinical_changed := tg_op = 'UPDATE' and (new.body_md is distinct from old.body_md or new.title is distinct from old.title);
  end if;

  -- Approving requires admin (auth.uid() is null for trusted server/migration context).
  if new.clinical_review_status = 'approved'
     and (tg_op = 'INSERT' or old.clinical_review_status <> 'approved')
     and auth.uid() is not null and not public.has_role('admin') then
    raise exception 'Only an admin can give clinical approval' using errcode = '42501';
  end if;

  if new.clinical_review_status = 'approved' and (tg_op = 'INSERT' or old.clinical_review_status <> 'approved') then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  elsif clinical_changed and old.clinical_review_status = 'approved'
        and new.clinical_review_status = 'approved' and auth.uid() is not null and not public.has_role('admin') then
    -- a non-admin edited approved clinical text: send it back for review
    new.clinical_review_status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  if tg_op = 'UPDATE' then new.updated_by := coalesce(auth.uid(), new.updated_by); end if;
  return new;
end $$;
create trigger treatments_review_guard before insert or update on public.treatments
  for each row execute function public.guard_clinical_review();
create trigger articles_review_guard before insert or update on public.articles
  for each row execute function public.guard_clinical_review();

-- ─────────────────────────── Enquiries ───────────────────────────
create table public.appointment_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default public.short_reference('APT'),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 8 and 20),
  email text check (email is null or char_length(email) <= 200),
  treatment_slug text,
  treatment_label text,
  preferred_date date,
  time_preference public.time_preference not null default 'any',
  message text check (message is null or char_length(message) <= 1500),
  privacy_ack boolean not null check (privacy_ack),
  privacy_notice_version text not null,
  status public.enquiry_status not null default 'new',
  staff_notes text check (staff_notes is null or char_length(staff_notes) <= 4000),
  source_page text,
  handled_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index appointment_enquiries_created_idx on public.appointment_enquiries (created_at desc);
create index appointment_enquiries_status_idx on public.appointment_enquiries (status);
create trigger appointment_enquiries_updated before update on public.appointment_enquiries
  for each row execute function public.set_updated_at();

create table public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default public.short_reference('MSG'),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text check (phone is null or char_length(phone) between 8 and 20),
  email text check (email is null or char_length(email) <= 200),
  subject text check (subject is null or char_length(subject) <= 160),
  message text not null check (char_length(message) between 2 and 2000),
  privacy_ack boolean not null check (privacy_ack),
  privacy_notice_version text not null,
  status public.enquiry_status not null default 'new',
  staff_notes text check (staff_notes is null or char_length(staff_notes) <= 4000),
  source_page text,
  handled_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contact_reachable check (phone is not null or email is not null)
);
create index contact_enquiries_created_idx on public.contact_enquiries (created_at desc);
create trigger contact_enquiries_updated before update on public.contact_enquiries
  for each row execute function public.set_updated_at();

-- ─────────────────────────── Settings & profile ───────────────────────────
create table public.clinic_settings (
  id smallint primary key default 1 check (id = 1),
  clinic_name text not null,
  tagline text not null default '',
  phone_display text not null,
  phone_e164 text not null,
  whatsapp_number text not null,             -- digits only, e.g. 919810164630
  whatsapp_greeting text not null default 'Hello Amulya Clinic, I would like to enquire about a consultation.',
  email text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  locality text not null default '',
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  maps_url text not null,
  opening_hours jsonb,                       -- null = not yet confirmed by the clinic (never invented)
  social_links jsonb not null default '[]'::jsonb,
  notification_emails text[] not null default '{}',
  enquiry_retention_days int not null default 365 check (enquiry_retention_days between 30 and 3650),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create trigger clinic_settings_updated before update on public.clinic_settings
  for each row execute function public.set_updated_at();

create table public.doctor_profile (
  id smallint primary key default 1 check (id = 1),
  full_name text not null,
  display_title text not null default '',
  short_bio text not null default '',
  long_bio_md text not null default '',
  -- [{ "label": "MBBS", "detail": "University College of Medical Sciences, University of Delhi", "verified": false }]
  qualifications jsonb not null default '[]'::jsonb check (jsonb_typeof(qualifications) = 'array'),
  experience_statement text,
  experience_verified boolean not null default false,
  memberships jsonb not null default '[]'::jsonb check (jsonb_typeof(memberships) = 'array'),
  affiliations jsonb not null default '[]'::jsonb check (jsonb_typeof(affiliations) = 'array'),
  registration_number text,
  registration_council text,
  registration_verified boolean not null default false,
  portrait_media_id uuid references public.media (id) on delete set null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create trigger doctor_profile_updated before update on public.doctor_profile
  for each row execute function public.set_updated_at();

-- Editable website copy (homepage blocks, FAQs, legal pages …) keyed by a stable id.
create table public.site_content (
  key text primary key check (key ~ '^[a-z0-9_.-]+$'),
  label text not null default '',
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create trigger site_content_updated before update on public.site_content
  for each row execute function public.set_updated_at();

create table public.seo_overrides (
  path text primary key check (path ~ '^/'),
  title text check (title is null or char_length(title) <= 70),
  description text check (description is null or char_length(description) <= 170),
  og_image_url text,
  noindex boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
create trigger seo_overrides_updated before update on public.seo_overrides
  for each row execute function public.set_updated_at();

-- ─────────────────────────── Governance ───────────────────────────
create table public.approval_items (
  id uuid primary key default gen_random_uuid(),
  area text not null,
  title text not null,
  detail text not null default '',
  status public.approval_status not null default 'open',
  resolution_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb not null default '{}'::jsonb,     -- never contains patient data
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

create or replace function public.write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec_id text;
  info jsonb := '{}'::jsonb;
begin
  rec_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'key', to_jsonb(new) ->> 'path');
  if tg_table_name in ('appointment_enquiries', 'contact_enquiries') and tg_op = 'UPDATE' then
    info := jsonb_build_object('status_from', old.status, 'status_to', new.status);
  elsif tg_table_name in ('treatments', 'articles') and tg_op <> 'DELETE' then
    info := jsonb_build_object('slug', to_jsonb(new) ->> 'slug', 'status', to_jsonb(new) ->> 'status',
                               'review', to_jsonb(new) ->> 'clinical_review_status');
  end if;
  insert into public.audit_log (actor, action, entity, entity_id, detail)
  values (auth.uid(), lower(tg_op), tg_table_name, rec_id, info);
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['treatments','articles','media','clinic_settings','doctor_profile','site_content',
                           'seo_overrides','staff_profiles','approval_items','appointment_enquiries','contact_enquiries']
  loop
    execute format('create trigger %I_audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t, t);
  end loop;
end $$;

-- ─────────────────────────── Rate limiting ───────────────────────────
create table public.rate_limit_hits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (bucket, window_start)
);

-- Returns true when the call is allowed. Bucket keys are salted hashes (no raw IPs stored).
create or replace function public.consume_rate_limit(p_bucket text, p_max int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into public.rate_limit_hits (bucket, window_start) values (p_bucket, w)
  on conflict (bucket, window_start) do update set hits = public.rate_limit_hits.hits + 1
  returning hits into n;
  delete from public.rate_limit_hits where window_start < now() - interval '1 day';
  return n <= p_max;
end $$;

-- Retention: delete closed/spam enquiries older than the configured window (call daily via pg_cron).
create or replace function public.purge_expired_enquiries() returns int
language plpgsql security definer set search_path = public as $$
declare
  days int;
  n1 int; n2 int;
begin
  if auth.uid() is not null and not public.has_role('admin') then
    raise exception 'admin only' using errcode = '42501';
  end if;
  select enquiry_retention_days into days from public.clinic_settings where id = 1;
  days := coalesce(days, 365);
  delete from public.appointment_enquiries where status in ('closed', 'spam') and created_at < now() - make_interval(days => days);
  get diagnostics n1 = row_count;
  delete from public.contact_enquiries where status in ('closed', 'spam') and created_at < now() - make_interval(days => days);
  get diagnostics n2 = row_count;
  return n1 + n2;
end $$;
