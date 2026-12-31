-- TerraMatrix Academy — Free Learner Accounts (Email Pool + Extended Free Mock Access)
-- Idempotent migration for Supabase Dashboard -> SQL Editor

create table if not exists public.free_learners (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique not null,
  phone text not null,
  organisation text,
  age_confirmed_13_plus boolean not null default true,
  terms_version text not null default '3.2',
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

create index if not exists idx_free_learners_email on public.free_learners (lower(email));

alter table public.free_learners enable row level security;

drop policy if exists "Admin full access on free_learners" on public.free_learners;
create policy "Admin full access on free_learners" on public.free_learners
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.register_free_learner(
  p_name text,
  p_email text,
  p_phone text,
  p_organisation text default '',
  p_terms_version text default '3.2'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_phone text := public.normalize_in_phone(p_phone);
  v_name text := trim(coalesce(p_name, ''));
  v_row public.free_learners%rowtype;
begin
  if v_email = '' or length(v_phone) <> 10 or v_name = '' then
    return jsonb_build_object('ok', false, 'error', 'Valid full name, email, and 10-digit mobile number are required.');
  end if;

  insert into public.free_learners (full_name, email, phone, organisation, age_confirmed_13_plus, terms_version)
  values (v_name, v_email, v_phone, nullif(trim(coalesce(p_organisation, '')), ''), true, coalesce(nullif(p_terms_version, ''), '3.2'))
  on conflict (email) do update
    set full_name = excluded.full_name,
        phone = excluded.phone,
        organisation = coalesce(excluded.organisation, public.free_learners.organisation),
        last_login_at = now()
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'id', v_row.id,
    'name', v_row.full_name,
    'email', v_row.email,
    'phone', v_row.phone
  );
end;
$$;

grant execute on function public.register_free_learner(text, text, text, text, text) to anon, authenticated;
