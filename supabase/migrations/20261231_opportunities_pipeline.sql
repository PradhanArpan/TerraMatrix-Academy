-- TerraMatrix Academy — Pillar 2: Automated Opportunities Pipeline & Moderation Queue
-- Idempotent migration: safe to run in Supabase Dashboard -> SQL Editor.

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  source_hash text unique not null,
  title text not null,
  organization text not null,
  category text not null check (category in ('Research Fellowship', 'Industrial Internship', 'Hackathon & Competition', 'Exhibition', 'Scholarship')),
  discipline text not null,
  department text,
  specialization text,
  stipend_or_prize text,
  location text,
  mode text check (mode in ('On-site', 'Remote', 'Hybrid')),
  deadline_text text not null,
  deadline_iso date,
  is_rolling boolean not null default false,
  application_status text not null default 'Open' check (application_status in ('Open', 'Upcoming / Tentative', 'Closed')),
  official_url text not null,
  source_feed text,
  eligibility text,
  description text,
  verified boolean not null default true,
  moderation_status text not null default 'pending_review' check (moderation_status in ('pending_review', 'approved', 'rejected', 'expired')),
  http_status integer,
  http_last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_live_deadline
  on public.opportunities (moderation_status, application_status, deadline_iso asc);

alter table public.opportunities enable row level security;

drop policy if exists "Public reads approved live opportunities" on public.opportunities;
create policy "Public reads approved live opportunities" on public.opportunities
for select
using (
  moderation_status = 'approved'
  and application_status <> 'Closed'
  and (is_rolling = true or deadline_iso is null or deadline_iso >= current_date)
);

drop policy if exists "Admin full access on opportunities" on public.opportunities;
create policy "Admin full access on opportunities" on public.opportunities
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at before update on public.opportunities
for each row execute function public.set_updated_at();

-- Seed initial curated records with verified URLs and accurate statuses
insert into public.opportunities (
  source_hash, title, organization, category, discipline, department, specialization,
  stipend_or_prize, location, mode, deadline_text, deadline_iso, is_rolling,
  application_status, official_url, source_feed, eligibility, description,
  verified, moderation_status
)
values
  (
    'seed_lt_bis_official',
    'L&T Build India Scholarship (BIS) & Project Internship',
    'Larsen & Toubro Construction',
    'Industrial Internship',
    'Civil & Infrastructure',
    'Construction Engineering & Management',
    'BIM Infrastructure Detailing, Smart Mega-Structures & EPC',
    '100% M.Tech Tuition at IIT/NIT + ₹13,400 / month Stipend + Job Offer',
    'IIT Madras / IIT Delhi / NIT Trichy + L&T Project Sites',
    'On-site',
    'Check Official Portal for Intake',
    null,
    false,
    'Upcoming / Tentative',
    'https://www.lntecc.com/scholarship-for-engineering-students/',
    'Official L&T Scholarship Portal',
    'Final-year B.E. / B.Tech Civil Engineering with minimum 70% aggregate.',
    'Sponsored 2-year M.Tech in Construction Technology & Management with absorption into L&T.',
    true,
    'approved'
  ),
  (
    'seed_iitk_surge_official',
    'IIT Kanpur SURGE Summer Research Fellowship',
    'Indian Institute of Technology Kanpur',
    'Research Fellowship',
    'General Engineering & Applied Sciences',
    'Interdisciplinary Research & Computational Sciences',
    'Scientific Computing, Finite Element Mechanics & Applied Sciences',
    'Fellowship Support + Campus Accommodation (per cycle)',
    'IIT Kanpur Campus, Uttar Pradesh',
    'On-site',
    'Tentatively 2nd week of May – 2nd week of July',
    null,
    false,
    'Upcoming / Tentative',
    'https://www.iitk.ac.in/surge',
    'IIT Kanpur SURGE Official Portal',
    'Undergraduates in 3rd year with strong CGPA; verify portal announcement before applying.',
    'Intensive summer research programme under IIT Kanpur faculty mentors (tentative May–July window). Currently not open for submissions.',
    true,
    'approved'
  ),
  (
    'seed_siemens_energy_india',
    'Siemens Energy Numerical Simulation & FEA Internship',
    'Siemens Energy India Technology Center',
    'Industrial Internship',
    'Mechanical & Aerospace',
    'Thermal & Solid Mechanics',
    'Computational Fluid Dynamics (CFD) & High-temperature Stress',
    '₹35,000 / month',
    'Gurugram / Pune',
    'Hybrid',
    '28 February 2027',
    '2027-02-28',
    false,
    'Open',
    'https://www.siemens-energy.com/global/en/company/jobs.html',
    'Siemens Energy Careers',
    'Pre-final and final year B.Tech/M.Tech students with proficiency in ANSYS / Python.',
    'Hands-on numerical simulation on turbine blades, boundary layer flow, and structural fatigue life.',
    true,
    'approved'
  ),
  (
    'seed_csir_crri_summer',
    'CSIR-CRRI National Summer Research Internship',
    'Central Road Research Institute (CSIR-CRRI)',
    'Research Fellowship',
    'Civil & Infrastructure',
    'Transportation & Geotechnical Systems',
    'Pavement Mechanics, Subsurface Soil Stabilization & GIS',
    'Certificate + Research Project Credits + Laboratory Access',
    'New Delhi',
    'On-site',
    '31 March 2027',
    '2027-03-31',
    false,
    'Open',
    'https://crridom.gov.in/content/training-programs',
    'CSIR-CRRI Training Programmes',
    'B.Tech/M.Tech / M.Sc candidates interested in highway materials, GIS and soil dynamics.',
    'Work with CSIR scientists on pavement testing, remote sensing for alignments, and ground improvement.',
    true,
    'approved'
  ),
  (
    'seed_asce_india_challenge',
    'ASCE National Student Infrastructure Symposium & Design Challenge',
    'American Society of Civil Engineers (ASCE India Section)',
    'Hackathon & Competition',
    'Civil & Infrastructure',
    'Structural & Geotechnical Design',
    'Earthquake-Resistant Tall Buildings & Sustainable Bridge Design',
    'National Trophy + ₹75,000 Cash + International Convention Travel Grant',
    'Hyderabad / Bengaluru',
    'On-site',
    '15 April 2027',
    '2027-04-15',
    false,
    'Open',
    'https://www.asce.org',
    'ASCE Official Portal',
    'Student members of ASCE or registered infrastructure/earth sciences students.',
    'Physical scaled structural model design and evaluation with full calculation dossiers and CAD plans.',
    true,
    'approved'
  ),
  (
    'seed_aicte_sih_infra',
    'Smart India Hackathon (SIH) – Infrastructure & Clean Tech Theme',
    'Ministry of Education & AICTE',
    'Hackathon & Competition',
    'General Engineering & Applied Sciences',
    'Smart Infrastructure, Disaster Resilience & AI',
    'Sensor IoT, Flood Inundation AI & Renewable Energy',
    '₹1,00,000 Cash Prize per problem statement + Incubation Support',
    'Designated Nodal Centers Across India',
    'Hybrid',
    '20 November 2027',
    '2027-11-20',
    false,
    'Open',
    'https://www.sih.gov.in',
    'AICTE / MoE SIH Portal',
    'College student teams of 6 members with at least 1 female team member.',
    'National competition solving problem statements from Central Ministries, State Governments, and PSUs.',
    true,
    'approved'
  )
on conflict (source_hash) do nothing;
