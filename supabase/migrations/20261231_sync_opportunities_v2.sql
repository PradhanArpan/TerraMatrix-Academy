-- TerraMatrix Academy — Sync Opportunities Categories ('University / College Event') & Cleaned Verified Dates
-- Run in Supabase Dashboard -> SQL Editor

alter table public.opportunities drop constraint if exists opportunities_category_check;
alter table public.opportunities
  add constraint opportunities_category_check
  check (
    category in (
      'Research Fellowship',
      'Industrial Internship',
      'Hackathon & Competition',
      'University / College Event',
      'Exhibition',
      'Scholarship'
    )
  );

-- Clean up old guessed 2027 seeds & stale URLs
delete from public.opportunities where source_hash in ('seed_siemens_energy_india', 'seed_asce_india_challenge');

update public.opportunities
set
  category = 'Scholarship',
  application_status = 'Upcoming / Tentative',
  deadline_text = 'Check Official Portal for 2027 Intake',
  deadline_iso = null
where source_hash = 'seed_lt_bis_official';

update public.opportunities
set
  official_url = 'https://iitk.ac.in/ooa/surge/',
  application_status = 'Upcoming / Tentative',
  deadline_text = 'Expected Feb 2027 · Programme: 2nd wk May – 2nd wk Jul',
  deadline_iso = null
where source_hash = 'seed_iitk_surge_official';

update public.opportunities
set
  official_url = 'https://www.crridom.gov.in/',
  is_rolling = true,
  application_status = 'Open',
  deadline_text = 'Rolling Monthly Scrutiny (Apply Anytime)',
  deadline_iso = null
where source_hash = 'seed_csir_crri_summer';

update public.opportunities
set
  application_status = 'Upcoming / Tentative',
  deadline_text = 'SIH 2026 Closed · 2027 Expected Aug–Sep 2027',
  deadline_iso = null
where source_hash = 'seed_aicte_sih_infra';

update public.opportunities
set
  official_url = 'https://www.ias.ac.in/',
  application_status = 'Closed',
  deadline_text = '2027 Cycle Closed (30 Nov 2026) · Results Mar–Apr 2027',
  deadline_iso = null
where source_hash = 'live_iasc_summer_fellowship';

insert into public.opportunities (
  source_hash, title, organization, category, discipline, department, specialization,
  stipend_or_prize, location, mode, deadline_text, deadline_iso, is_rolling,
  application_status, official_url, source_feed, eligibility, description,
  verified, moderation_status
)
values
  (
    'opp_iitm_shaastra',
    'IIT Madras Shaastra 2027 – Technical Festival & Competitions',
    'Indian Institute of Technology Madras',
    'University / College Event',
    'General Engineering & Applied Sciences',
    'Multi-Disciplinary Engineering, AI & Design',
    'Technical Workshops, Robotics, Computational Challenges & Research Expo',
    'National Prizes, Certificates & Campus Expo Access',
    'IIT Madras Campus, Chennai',
    'On-site',
    '02 – 06 January 2027',
    '2027-01-06',
    false,
    'Open',
    'https://shaastra.org/',
    'IIT Madras Shaastra Official Portal',
    'Open to university/college students and young researchers across disciplines.',
    'Annual technical festival hosted at IIT Madras featuring engineering design challenges and workshops.',
    true,
    'approved'
  ),
  (
    'opp_iitr_cognizance',
    'IIT Roorkee Cognizance 2027 – Annual Technical Symposium',
    'Indian Institute of Technology Roorkee',
    'University / College Event',
    'Civil & Infrastructure',
    'Civil, Mechanical, Computing & Applied Sciences',
    'Structural Challenges, Geospatial Analytics, AI & Sustainability Tracks',
    'Competition Grants, Fellowships & National Certificates',
    'IIT Roorkee Campus, Uttarakhand',
    'Hybrid',
    '12 – 14 March 2027',
    '2027-03-14',
    false,
    'Open',
    'https://www.cognizance.org.in/',
    'IIT Roorkee Cognizance Official Portal',
    'Undergraduate & postgraduate university students; verify event-wise slots on portal.',
    'IIT Roorkee annual technical festival with multi-department engineering and science events.',
    true,
    'approved'
  )
on conflict (source_hash) do nothing;
