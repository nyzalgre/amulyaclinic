-- Row Level Security / authorisation tests. Run against the LOCAL test database only:
--   npm run test:rls
-- Each block raises an exception on failure; the runner reports PASS/FAIL per block.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, encrypted_password) values
  ('00000000-0000-4000-8000-0000000000a1', 'rls-admin@test.local', crypt('x', gen_salt('bf'))),
  ('00000000-0000-4000-8000-0000000000e1', 'rls-editor@test.local', crypt('x', gen_salt('bf'))),
  ('00000000-0000-4000-8000-0000000000f1', 'rls-desk@test.local', crypt('x', gen_salt('bf')));
insert into public.staff_profiles (id, email, role) values
  ('00000000-0000-4000-8000-0000000000a1', 'rls-admin@test.local', 'admin'),
  ('00000000-0000-4000-8000-0000000000e1', 'rls-editor@test.local', 'editor'),
  ('00000000-0000-4000-8000-0000000000f1', 'rls-desk@test.local', 'front_desk');
insert into public.appointment_enquiries (full_name, phone, privacy_ack, privacy_notice_version) values ('Test Patient', '+919999999999', true, 'test');

create or replace function pg_temp.as_role(r text, uid text) returns void language plpgsql as $$
begin
  execute format('set local role %I', r);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', r)::text, true);
  perform set_config('request.jwt.claim.sub', coalesce(uid, ''), true);
end $$;

-- 1. anon cannot read base treatments table
do $$ begin
  perform pg_temp.as_role('anon', null);
  begin perform 1 from public.treatments limit 1; raise exception 'FAIL: anon read treatments';
  exception when insufficient_privilege then raise notice 'PASS 1 anon blocked from base treatments table'; end;
  reset role;
end $$;

-- 2. anon reads the public view, clinical text masked while pending
do $$ declare n int; c int; begin
  perform pg_temp.as_role('anon', null);
  select count(*), count(intro) into n, c from public.public_treatments;
  if n = 0 then raise exception 'FAIL: public view empty'; end if;
  if c <> 0 then raise exception 'FAIL: pending clinical text exposed'; end if;
  raise notice 'PASS 2 public view returns % treatments with clinical text masked', n;
  reset role;
end $$;

-- 3/4. anon cannot read or write enquiries
do $$ begin
  perform pg_temp.as_role('anon', null);
  begin perform 1 from public.appointment_enquiries; raise exception 'FAIL: anon read enquiries';
  exception when insufficient_privilege then null; end;
  begin insert into public.appointment_enquiries (full_name, phone, privacy_ack, privacy_notice_version) values ('x y', '+919999999998', true, 't');
    raise exception 'FAIL: anon inserted enquiry';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS 3/4 anon cannot read or insert enquiries';
  reset role;
end $$;

-- 5. editor sees no patient enquiries
do $$ declare n int; begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000e1');
  select count(*) into n from public.appointment_enquiries;
  if n <> 0 then raise exception 'FAIL: editor can see enquiries'; end if;
  raise notice 'PASS 5 editor cannot see enquiries';
  reset role;
end $$;

-- 6. front desk sees enquiries but cannot edit treatments
do $$ declare n int; begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000f1');
  select count(*) into n from public.appointment_enquiries;
  if n < 1 then raise exception 'FAIL: front desk cannot see enquiries'; end if;
  update public.treatments set title = title || ' x';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: front desk updated treatments'; end if;
  raise notice 'PASS 6 front desk reads enquiries, cannot edit content';
  reset role;
end $$;

-- 7. editor cannot give clinical approval
do $$ begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000e1');
  begin update public.treatments set clinical_review_status = 'approved' where slug = 'rhinoplasty';
    raise exception 'FAIL: editor approved';
  exception when insufficient_privilege then raise notice 'PASS 7 editor cannot approve clinical content'; end;
  reset role;
end $$;

-- 8. admin approval exposes clinical text publicly
do $$ declare c int; begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000a1');
  update public.treatments set clinical_review_status = 'approved' where slug = 'rhinoplasty';
  reset role;
  perform pg_temp.as_role('anon', null);
  select count(intro) into c from public.public_treatments where slug = 'rhinoplasty';
  if c <> 1 then raise exception 'FAIL: approved text not visible'; end if;
  raise notice 'PASS 8 admin approval publishes clinical sections';
  reset role;
end $$;

-- 9. editor editing approved clinical text resets it to pending
do $$ declare s text; begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000e1');
  update public.treatments set intro = intro || ' (edited)' where slug = 'rhinoplasty';
  select clinical_review_status into s from public.treatments where slug = 'rhinoplasty';
  if s <> 'pending' then raise exception 'FAIL: status stayed %', s; end if;
  raise notice 'PASS 9 non-admin edit sends approved content back to review';
  reset role;
end $$;

-- 10. unverified doctor credentials never reach the public view
do $$ declare n int; begin
  perform pg_temp.as_role('anon', null);
  select jsonb_array_length(qualifications) + jsonb_array_length(memberships) + jsonb_array_length(affiliations) into n from public.public_doctor_profile;
  if n <> 0 then raise exception 'FAIL: unverified credentials exposed'; end if;
  raise notice 'PASS 10 unverified credentials hidden';
  reset role;
end $$;

-- 11. anon cannot call the rate limiter or purge function; front desk cannot purge
do $$ begin
  perform pg_temp.as_role('anon', null);
  begin perform public.consume_rate_limit('x', 1, 60); raise exception 'FAIL: anon called rate limiter';
  exception when insufficient_privilege then null; end;
  reset role;
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000f1');
  begin perform public.purge_expired_enquiries(); raise exception 'FAIL: front desk purged';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS 11 privileged functions protected';
  reset role;
end $$;

-- 12. audit log captured staff changes without patient data
do $$ declare n int; begin
  select count(*) into n from public.audit_log where entity = 'treatments' and actor = '00000000-0000-4000-8000-0000000000a1';
  if n < 1 then raise exception 'FAIL: no audit entries'; end if;
  if exists (select 1 from public.audit_log where detail::text ilike '%Test Patient%') then raise exception 'FAIL: patient data in audit log'; end if;
  raise notice 'PASS 12 audit log records actor, no patient data';
end $$;

-- 13. non-admin cannot change staff roles
do $$ declare n int; begin
  perform pg_temp.as_role('authenticated', '00000000-0000-4000-8000-0000000000e1');
  update public.staff_profiles set role = 'admin' where id = '00000000-0000-4000-8000-0000000000e1';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: editor escalated own role'; end if;
  raise notice 'PASS 13 privilege escalation blocked';
  reset role;
end $$;

rollback;
