-- TerraMatrix Academy — Admin & Founder Mobile/Desktop UI Review Notes
-- Optional cloud sync table so review notes taken on your phone sync across devices for Admin.

create table if not exists public.ui_review_notes (
  id uuid primary key default gen_random_uuid(),
  route text not null,
  viewport_mode text not null default 'Mobile',
  viewport_size text not null default '390x844',
  theme text not null default 'light',
  note_type text not null default 'UI / Text Size Edit',
  section_tag text not null default 'General Layout',
  comment_text text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_ui_review_notes_status_created
  on public.ui_review_notes (status, created_at desc);

alter table public.ui_review_notes enable row level security;

drop policy if exists "Admin full access on ui_review_notes" on public.ui_review_notes;
create policy "Admin full access on ui_review_notes" on public.ui_review_notes
for all to authenticated using (public.is_admin()) with check (public.is_admin());
