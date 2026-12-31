-- TerraMatrix Academy - Admin Auth, RLS Writes, Storage Policies, Login RPCs & India Compliance
-- Idempotent migration: safe to run in Supabase Dashboard -> SQL Editor.

-- -------------------------------------------------------------------
-- 1. Instructor moderation & portal sync columns
-- -------------------------------------------------------------------
alter table public.instructors
  add column if not exists moderation_status text not null default 'Approved',
  add column if not exists admin_feedback text,
  add column if not exists pending_expertise text,
  add column if not exists pending_bio text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'instructors_moderation_status_check'
  ) then
    alter table public.instructors
      add constraint instructors_moderation_status_check
      check (moderation_status in ('Approved', 'Pending Review', 'Changes Requested'));
  end if;
end $$;

-- -------------------------------------------------------------------
-- 2. Admin allowlist & RLS helper
-- -------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  full_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admin reads own record" on public.admin_users;
create policy "Admin reads own record" on public.admin_users
for select to authenticated
using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.role() = 'authenticated' and (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or exists (
      select 1
      from public.admin_users a
      where a.is_active = true
        and lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- -------------------------------------------------------------------
-- 3. Authenticated Admin write/read RLS policies across core tables
-- -------------------------------------------------------------------
do $$
declare
  tbl text;
  core_tables text[] := array[
    'levels',
    'categories',
    'themes',
    'instructors',
    'courses',
    'course_instructors',
    'learning_videos',
    'webinars',
    'webinar_instructors',
    'workshops',
    'workshop_instructors',
    'general_enquiries',
    'registrations',
    'enrollments',
    'payments'
  ];
begin
  foreach tbl in array core_tables loop
    execute format('drop policy if exists "Admin full access on %I" on public.%I', tbl, tbl);
    execute format(
      'create policy "Admin full access on %I" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      tbl,
      tbl
    );
  end loop;
end $$;

-- -------------------------------------------------------------------
-- 4. Supabase Storage Admin upload/update/delete policies
-- -------------------------------------------------------------------
drop policy if exists "Admin upload TerraMatrix buckets" on storage.objects;
create policy "Admin upload TerraMatrix buckets" on storage.objects
for insert to authenticated
with check (
  bucket_id in (
    'terramatrix-logos',
    'terramatrix-instructors',
    'terramatrix-courses',
    'terramatrix-events',
    'terramatrix-documents'
  )
  and public.is_admin()
);

drop policy if exists "Admin update TerraMatrix buckets" on storage.objects;
create policy "Admin update TerraMatrix buckets" on storage.objects
for update to authenticated
using (
  bucket_id in (
    'terramatrix-logos',
    'terramatrix-instructors',
    'terramatrix-courses',
    'terramatrix-events',
    'terramatrix-documents'
  )
  and public.is_admin()
)
with check (
  bucket_id in (
    'terramatrix-logos',
    'terramatrix-instructors',
    'terramatrix-courses',
    'terramatrix-events',
    'terramatrix-documents'
  )
  and public.is_admin()
);

drop policy if exists "Admin delete TerraMatrix buckets" on storage.objects;
create policy "Admin delete TerraMatrix buckets" on storage.objects
for delete to authenticated
using (
  bucket_id in (
    'terramatrix-logos',
    'terramatrix-instructors',
    'terramatrix-courses',
    'terramatrix-events',
    'terramatrix-documents'
  )
  and public.is_admin()
);

-- -------------------------------------------------------------------
-- 5. Phone-normalizing access verification RPCs for Student & Instructor login
-- -------------------------------------------------------------------
create or replace function public.normalize_in_phone(raw_phone text)
returns text
language plpgsql
immutable
as $$
declare
  digits text;
begin
  digits := regexp_replace(coalesce(raw_phone, ''), '[^0-9]', '', 'g');
  if length(digits) = 12 and left(digits, 2) = '91' then
    digits := substring(digits from 3);
  elsif length(digits) = 11 and left(digits, 1) = '0' then
    digits := substring(digits from 2);
  end if;
  return digits;
end;
$$;

create or replace function public.verify_student_access(p_email text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_phone text := public.normalize_in_phone(p_phone);
  v_rows jsonb;
begin
  if v_email = '' or length(v_phone) <> 10 then
    return '[]'::jsonb;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', e.id,
        'course_id', e.course_id,
        'course_title', coalesce(c.title, 'Course'),
        'learner_name', e.learner_name,
        'learner_email', lower(e.learner_email),
        'learner_phone', public.normalize_in_phone(e.learner_phone),
        'enrollment_status', e.enrollment_status,
        'certificate_url', e.certificate_url,
        'created_at', e.created_at
      )
      order by e.created_at desc
    ),
    '[]'::jsonb
  )
  into v_rows
  from public.enrollments e
  left join public.courses c on c.id = e.course_id
  where lower(trim(coalesce(e.learner_email, ''))) = v_email
    and public.normalize_in_phone(e.learner_phone) = v_phone
    and e.enrollment_status in ('Enrolled', 'Ongoing', 'Completed');

  return v_rows;
end;
$$;

grant execute on function public.verify_student_access(text, text) to anon, authenticated;

create or replace function public.verify_instructor_access(p_email text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_phone text := public.normalize_in_phone(p_phone);
  v_instructor record;
begin
  if v_email = '' or length(v_phone) <> 10 then
    return jsonb_build_object('found', false);
  end if;

  select *
  into v_instructor
  from public.instructors i
  where lower(trim(coalesce(i.email, ''))) = v_email
    and public.normalize_in_phone(i.phone) = v_phone
  limit 1;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  return jsonb_build_object(
    'found', true,
    'id', v_instructor.id,
    'name', v_instructor.name,
    'email', lower(v_instructor.email),
    'phone', public.normalize_in_phone(v_instructor.phone),
    'status', v_instructor.status,
    'moderation_status', coalesce(v_instructor.moderation_status, 'Approved')
  );
end;
$$;

grant execute on function public.verify_instructor_access(text, text) to anon, authenticated;

-- -------------------------------------------------------------------
-- 6. India Pre-Launch Compliance Tables (Consent Audit + Copyright/Grievance)
-- -------------------------------------------------------------------
create table if not exists public.user_consent_audit_log (
  id uuid primary key default gen_random_uuid(),
  subject_email text,
  context text not null check (context in ('course_registration', 'webinar_registration', 'workshop_registration', 'general_enquiry', 'signup')),
  terms_version text not null default '3.2',
  privacy_version text not null default 'DPDP-2023-2026.1',
  age_confirmed_13_plus boolean not null,
  consent_accepted boolean not null,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  accepted_at timestamptz not null default now()
);

alter table public.user_consent_audit_log enable row level security;

drop policy if exists "Public insert consent audit log" on public.user_consent_audit_log;
create policy "Public insert consent audit log" on public.user_consent_audit_log
for insert
with check (consent_accepted = true and age_confirmed_13_plus = true);

drop policy if exists "Admin read consent audit log" on public.user_consent_audit_log;
create policy "Admin read consent audit log" on public.user_consent_audit_log
for select to authenticated
using (public.is_admin());

create index if not exists idx_consent_audit_accepted_at on public.user_consent_audit_log(accepted_at desc);

create table if not exists public.grievance_takedown_notices (
  id uuid primary key default gen_random_uuid(),
  notice_number text unique not null,
  category text not null check (category in ('copyright_takedown', 'counter_notice', 'dpdp_privacy', 'accessibility', 'academic_grievance')),
  complainant_name text not null,
  complainant_email text not null,
  copyright_owner text,
  work_description text not null,
  content_url text,
  good_faith_declaration boolean not null default false,
  accuracy_declaration boolean not null default false,
  digital_signature text not null,
  status text not null default 'received' check (status in ('received', 'acknowledged', 'in_review', 'takedown_executed', 'resolved', 'dismissed')),
  resolution_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.grievance_takedown_notices enable row level security;

drop policy if exists "Public insert grievance takedown notice" on public.grievance_takedown_notices;
create policy "Public insert grievance takedown notice" on public.grievance_takedown_notices
for insert
with check (good_faith_declaration = true and accuracy_declaration = true);

drop policy if exists "Admin full access on grievance_takedown_notices" on public.grievance_takedown_notices;
create policy "Admin full access on grievance_takedown_notices" on public.grievance_takedown_notices
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop trigger if exists grievance_notices_set_updated_at on public.grievance_takedown_notices;
create trigger grievance_notices_set_updated_at before update on public.grievance_takedown_notices
for each row execute function public.set_updated_at();

create index if not exists idx_grievance_notices_created on public.grievance_takedown_notices(created_at desc);
