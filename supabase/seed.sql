-- TerraMatrix Academy — Idempotent Seed Script for Supabase (Phase 1)
-- Run this in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Uses deterministic UUIDs aligned with src/lib/appsScriptApi.ts so public registrations
-- and catalogue links sync seamlessly with the live frontend.

-- 1. Instructors
insert into public.instructors (
  id, name, designation, organisation, email, phone, profile, expertise, photo_url, resume_url, status, display_order
)
values
  (
    '00000000-0000-4000-8000-000000000001',
    'Dr. Arpan Pradhan',
    'Founder & Principal Consultant',
    'TerraMatrix Academy',
    'dr.arpanpradhan@gmail.com',
    '9876543210',
    'Civil and geotechnical engineering specialist with extensive research and consulting background in spatial analytics, river basin modeling, and computational methods.',
    array['Geotechnical Engineering', 'GIS', 'Water Resources', 'Python'],
    '/uploads/instructors/arpan.jpg',
    '/uploads/instructors/Arpan.pdf',
    'Active',
    1
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'Dr. Aniket Bhalkikar',
    'Structural Engineering Consultant',
    'TerraMatrix Academy',
    'aniket.bhalkikar@terramatrix.in',
    '9876543211',
    'Specialist in structural systems, advanced computer-aided finite element modeling, dynamic analysis, and seismic design verification.',
    array['Structural Analysis', 'SAP2000', 'ETABS', 'Finite Element Modeling'],
    '/uploads/instructors/aniket.jpg',
    '/uploads/instructors/Aniket.pdf',
    'Active',
    2
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    'Dr. Asit Kumar',
    'Senior Geospatial Specialist',
    'TerraMatrix Academy',
    'asit.kumar@terramatrix.in',
    '9876543212',
    'Expert in earth observation, multispectral satellite data processing, digital elevation modeling, and applied geographic information systems.',
    array['Remote Sensing', 'QGIS', 'Satellite Image Processing', 'Geomorphology'],
    '/uploads/instructors/asit.jpg',
    '/uploads/instructors/Asit.pdf',
    'Active',
    3
  ),
  (
    '00000000-0000-4000-8000-000000000004',
    'Ms. Neha Anil Choudhari',
    'BIM & Structural Drafting Specialist',
    'TerraMatrix Academy',
    'neha.choudhari@terramatrix.in',
    '9876543213',
    'Industry practitioner specializing in architectural modeling, structural reinforcement detailing, BIM interoperability, and professional engineering documentation.',
    array['AutoCAD', 'Autodesk Revit', 'BIM Coordination', 'Structural Detailing'],
    '/uploads/instructors/neha.jpg',
    '/uploads/instructors/Neha.pdf',
    'Active',
    4
  ),
  (
    '00000000-0000-4000-8000-000000000005',
    'Dr. Sovan Sankalp',
    'Geospatial & Environmental Engineer',
    'TerraMatrix Academy',
    'sovan.sankalp@terramatrix.in',
    '9876543214',
    'Specialist in geospatial technology applications, catchment delineation, terrain analysis, and environmental data workflows for civil infrastructure.',
    array['QGIS', 'Spatial Data Infrastructure', 'Field Survey', 'Hydrologic Systems'],
    '/uploads/instructors/sovan.jpg',
    '/uploads/instructors/Sovan.pdf',
    'Active',
    5
  )
on conflict (id) do update set
  name = excluded.name,
  designation = excluded.designation,
  organisation = excluded.organisation,
  expertise = excluded.expertise,
  photo_url = excluded.photo_url,
  resume_url = excluded.resume_url,
  status = excluded.status,
  display_order = excluded.display_order;

-- 2. Courses (lookup taxonomy IDs from existing seeded tables)
insert into public.courses (
  id, title, short_title, category_id, theme_id, level_id,
  duration_hours, duration_label, mode, fee, fee_label, start_date,
  certification, short_description, course_overview, learning_outcomes,
  image_url, document_url, status, display_order
)
values
  (
    '00000000-0000-4000-8001-000000000001',
    'Industry-Oriented Training on Structural Engineering and Geospatial Applications',
    'Structural Engineering & GIS',
    (select id from public.categories where name = 'Engineering Tools' limit 1),
    (select id from public.themes where name = 'Structural Analysis' limit 1),
    (select id from public.levels where name = 'Intermediate' limit 1),
    60, '60 Hours', 'Blended', 2499, '₹2,499', '2026-08-01',
    'Completion Certificate',
    'Hands-on, multi-module training bridging architectural drafting in AutoCAD, structural analysis in SAP2000, and geospatial analysis in QGIS.',
    'Hands-on, multi-module training bridging architectural drafting in AutoCAD, structural analysis in SAP2000, and geospatial analysis in QGIS.',
    array[
      'Master AutoCAD drafting conventions and detailing',
      'Perform 3D structural frame modeling in SAP2000',
      'Execute GIS spatial mapping and terrain overlays in QGIS',
      'Deliver integrated engineering project documentation'
    ],
    '/domain-civil.jpg',
    '/uploads/documents/SE-GIS.pdf',
    'Published',
    1
  ),
  (
    '00000000-0000-4000-8001-000000000002',
    'GIS Applications for Civil & Environmental Engineers',
    'GIS Applications',
    (select id from public.categories where name = 'Digital Skills' limit 1),
    (select id from public.themes where name = 'GIS and Mapping' limit 1),
    (select id from public.levels where name = 'Foundation' limit 1),
    30, '30 Hours', 'Online', 1999, '₹1,999', '2026-08-15',
    'Completion Certificate',
    'Hands-on training in vector/raster data handling, digital elevation models, terrain analysis, coordinate systems, and cartographic map composition.',
    'Hands-on training in vector/raster data handling, digital elevation models, terrain analysis, coordinate systems, and cartographic map composition.',
    array[
      'Understand coordinate reference systems and projections',
      'Digitize and georeference survey data in QGIS',
      'Process DEM rasters for watershed slope and drainage analysis',
      'Export publication-ready engineering map layouts'
    ],
    '/course-gis.jpg',
    null,
    'Published',
    2
  ),
  (
    '00000000-0000-4000-8001-000000000006',
    'Statistics, Research Methodology & Engineering Data Analytics (MOOC)',
    'Engineering Statistics MOOC',
    (select id from public.categories where name = 'Research & Data' limit 1),
    (select id from public.themes where name = 'Statistics and Data Analysis' limit 1),
    (select id from public.levels where name = 'Foundation' limit 1),
    40, '40 Hours', 'Online', 2499, '₹2,499', '2026-09-01',
    'Verified MOOC Certificate',
    'An intensive 8-module MOOC covering research design, sampling methods, descriptive analytics, probability, hypothesis testing, ANOVA, linear and multiple regression, with a hands-on research mini-project.',
    'An intensive 8-module MOOC covering research design, sampling methods, descriptive analytics, probability, hypothesis testing, ANOVA, linear and multiple regression, with a hands-on research mini-project.',
    array[
      'Master measurement scales and scientific research design',
      'Formulate probability and stratified sampling strategies to eliminate experimental bias',
      'Execute hypothesis testing, p-value evaluation, parametric and non-parametric tests',
      'Fit OLS linear and multiple regression models and deliver a scientific mini-project'
    ],
    '/domain-computational.jpg',
    null,
    'Published',
    3
  ),
  (
    '00000000-0000-4000-8001-000000000007',
    'Advanced Hydrodynamic & 2D River Basin Modeling with HEC-RAS',
    'Hydrodynamic 2D Modeling',
    (select id from public.categories where name = 'Water & Environment' limit 1),
    (select id from public.themes where name = 'River Analysis' limit 1),
    (select id from public.levels where name = 'Advanced' limit 1),
    40, '40 Hours', 'Online', 2999, '₹2,999', '2026-10-01',
    'Completion Certificate',
    'End-to-end 1D/2D unsteady river hydrodynamics, shallow-water solvers, terrain mesh generation, dam-break risk, and floodplain inundation mapping.',
    'End-to-end 1D/2D unsteady river hydrodynamics, shallow-water solvers, terrain mesh generation, dam-break risk, and floodplain inundation mapping.',
    array[
      'Prepare high-resolution LiDAR terrain models in RAS Mapper',
      'Formulate 2D computational meshes and boundary condition hydrographs',
      'Simulate dam-break flood waves and urban inundation extents',
      'Calibrate Manning roughness parameters and export flood risk maps'
    ],
    '/course-hydrology.jpg',
    null,
    'Published',
    4
  )
on conflict (id) do update set
  title = excluded.title,
  short_title = excluded.short_title,
  duration_label = excluded.duration_label,
  fee_label = excluded.fee_label,
  status = excluded.status;

-- 3. Course-Instructor links
insert into public.course_instructors (course_id, instructor_id, display_order)
values
  ('00000000-0000-4000-8001-000000000001', '00000000-0000-4000-8000-000000000004', 1),
  ('00000000-0000-4000-8001-000000000001', '00000000-0000-4000-8000-000000000002', 2),
  ('00000000-0000-4000-8001-000000000001', '00000000-0000-4000-8000-000000000005', 3),
  ('00000000-0000-4000-8001-000000000002', '00000000-0000-4000-8000-000000000005', 1),
  ('00000000-0000-4000-8001-000000000002', '00000000-0000-4000-8000-000000000003', 2),
  ('00000000-0000-4000-8001-000000000006', '00000000-0000-4000-8000-000000000001', 1),
  ('00000000-0000-4000-8001-000000000007', '00000000-0000-4000-8000-000000000005', 1)
on conflict (course_id, instructor_id) do nothing;

-- 4. Webinars & Workshops
insert into public.webinars (
  id, title, category_id, theme_id, date, time, mode, fee, fee_label,
  certification, short_description, image_url, status, display_order
)
values
  (
    '00000000-0000-4000-8002-000000000001',
    'Geospatial Intelligence for Flood Risk & Infrastructure Resilience',
    (select id from public.categories where name = 'Digital Skills' limit 1),
    (select id from public.themes where name = 'GIS and Mapping' limit 1),
    '2026-08-22', '18:00:00', 'Online', 0, 'Free',
    'Participation Certificate',
    'Expert briefing on combining DEM hydrology, QGIS spatial analytics, and satellite rainfall datasets for catchment flood assessment.',
    '/domain-geospatial.jpg', 'Upcoming', 1
  ),
  (
    '00000000-0000-4000-8002-000000000002',
    'AI & Digital Twins in Civil Infrastructure Health Monitoring',
    (select id from public.categories where name = 'Professional Practice' limit 1),
    (select id from public.themes where name = 'Industry Readiness' limit 1),
    '2026-09-05', '17:30:00', 'Online', 0, 'Free',
    'Participation Certificate',
    'Live engineering seminar on telemetry pipelines, physics-informed machine learning, and bridge structural health diagnostics.',
    '/domain-ai.jpg', 'Upcoming', 2
  )
on conflict (id) do update set title = excluded.title, status = excluded.status;

insert into public.workshops (
  id, title, category_id, theme_id, date, time, mode, fee, fee_label,
  certification, short_description, image_url, status, display_order
)
values
  (
    '00000000-0000-4000-8003-000000000001',
    'Hands-On 2D Floodplain Mapping Studio with QGIS & HEC-RAS',
    (select id from public.categories where name = 'Water & Environment' limit 1),
    (select id from public.themes where name = 'River Analysis' limit 1),
    '2026-08-29', '10:00:00', 'Online', 499, '₹499',
    'Completion Certificate',
    'Intensive 1-day weekend studio building a 2D river reach mesh, running unsteady breach scenarios, and producing hazard maps.',
    '/course-hydrology.jpg', 'Upcoming', 1
  ),
  (
    '00000000-0000-4000-8003-000000000002',
    'Parametric BIM Detailing & Reinforcement Coordination Lab',
    (select id from public.categories where name = 'Engineering Tools' limit 1),
    (select id from public.themes where name = 'BIM and Documentation' limit 1),
    '2026-09-12', '10:00:00', 'Blended', 599, '₹599',
    'Completion Certificate',
    'Guided Revit + AutoCAD coordination lab covering rebar scheduling, clash checks, and drawing deliverables.',
    '/course-revit.jpg', 'Upcoming', 2
  )
on conflict (id) do update set title = excluded.title, status = excluded.status;

-- 5. Learning Videos
insert into public.learning_videos (
  id, title, category_id, theme_id, level_id, short_description, video_url, thumbnail_url, status, display_order
)
values
  (
    '00000000-0000-4000-8004-000000000001',
    'QGIS Watershed Delineation from SRTM DEM in 15 Minutes',
    (select id from public.categories where name = 'Digital Skills' limit 1),
    (select id from public.themes where name = 'GIS and Mapping' limit 1),
    (select id from public.levels where name = 'Foundation' limit 1),
    'Step-by-step terrain sink filling, flow direction, stream order extraction, and basin polygon export in QGIS.',
    'https://www.youtube.com/watch?v=kCmNWMTux44',
    '/course-gis.jpg',
    'Published',
    1
  ),
  (
    '00000000-0000-4000-8004-000000000002',
    'Nonlinear Pushover & Seismic Response Spectrum Checks in SAP2000',
    (select id from public.categories where name = 'Engineering Tools' limit 1),
    (select id from public.themes where name = 'Structural Analysis' limit 1),
    (select id from public.levels where name = 'Intermediate' limit 1),
    'Practical workflow for assigning plastic hinges, IS 1893 spectra, and drift checks for RC moment frames.',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    '/domain-civil.jpg',
    'Published',
    2
  )
on conflict (id) do update set title = excluded.title, status = excluded.status;
