-- TerraMatrix Academy — Pillar 4: NotebookLM-Style Topic Studio Packs & Knowledge Retrieval
-- Safe idempotent migration for Supabase Dashboard -> SQL Editor

create table if not exists public.topic_studio_packs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  discipline text not null,
  subtitle text not null,
  sources jsonb not null default '[]'::jsonb,
  brief_markdown text not null,
  study_guide_sections jsonb not null default '[]'::jsonb,
  diagram_nodes jsonb not null default '[]'::jsonb,
  diagram_edges jsonb not null default '[]'::jsonb,
  formula_cards jsonb not null default '[]'::jsonb,
  code_snippet jsonb,
  flashcards jsonb not null default '[]'::jsonb,
  quick_check jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_topic_studio_slug
  on public.topic_studio_packs (is_published, slug);

alter table public.topic_studio_packs enable row level security;

drop policy if exists "Public reads published topic packs" on public.topic_studio_packs;
create policy "Public reads published topic packs" on public.topic_studio_packs
for select using (is_published = true);

drop policy if exists "Admin full access on topic_studio_packs" on public.topic_studio_packs;
create policy "Admin full access on topic_studio_packs" on public.topic_studio_packs
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists topic_studio_packs_set_updated_at on public.topic_studio_packs;
create trigger topic_studio_packs_set_updated_at before update on public.topic_studio_packs
for each row execute function public.set_updated_at();
