-- TerraMatrix Academy — Scalable Examination Papers & Solved Question Bank Schema
-- Supports large multi-subject, multi-year, shift/set question papers (MCQ, MSQ, NAT).

create table if not exists public.exam_papers (
  id uuid primary key default gen_random_uuid(),
  paper_code text unique not null,
  exam_family text not null,
  discipline text not null,
  subject_name text not null,
  paper_title text not null,
  exam_year integer,
  shift_set text,
  duration_minutes integer not null default 60,
  total_marks numeric(6,2) not null default 100,
  question_count integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid references public.exam_papers(id) on delete cascade,
  track_code text not null,
  question_number integer not null default 1,
  question_type text not null default 'MCQ' check (question_type in ('MCQ', 'MSQ', 'NAT')),
  topic text not null,
  subtopic text,
  difficulty text not null default 'Intermediate' check (difficulty in ('Foundational', 'Intermediate', 'Advanced')),
  question_md text not null,
  options_json jsonb not null default '[]'::jsonb,
  correct_index integer not null default 0,
  correct_indices jsonb,
  nat_min numeric,
  nat_max numeric,
  nat_unit text,
  explanation_md text not null,
  formula_latex text,
  source_citation text,
  exam_year integer,
  marks numeric(4,2) not null default 1.0,
  negative_marks numeric(4,2) not null default 0.33,
  is_sample boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_papers_family_year
  on public.exam_papers (is_published, exam_family, exam_year desc);

create unique index if not exists idx_exam_questions_paper_num
  on public.exam_questions (paper_id, question_number);

create index if not exists idx_exam_questions_paper_order
  on public.exam_questions (paper_id, question_number asc);

create index if not exists idx_exam_questions_topic_filter
  on public.exam_questions (track_code, topic, difficulty, question_type);

alter table public.exam_papers enable row level security;
alter table public.exam_questions enable row level security;

drop policy if exists "Public read published exam papers" on public.exam_papers;
create policy "Public read published exam papers" on public.exam_papers
for select using (is_published = true);

drop policy if exists "Admin full access on exam_papers" on public.exam_papers;
create policy "Admin full access on exam_papers" on public.exam_papers
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read exam questions" on public.exam_questions;
create policy "Public read exam questions" on public.exam_questions
for select using (true);

drop policy if exists "Admin full access on exam_questions" on public.exam_questions;
create policy "Admin full access on exam_questions" on public.exam_questions
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists exam_papers_set_updated_at on public.exam_papers;
create trigger exam_papers_set_updated_at before update on public.exam_papers
for each row execute function public.set_updated_at();
