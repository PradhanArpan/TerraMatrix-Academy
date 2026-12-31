export type EngineeringBranch =
  | "Civil & Infrastructure"
  | "Mechanical & Aerospace"
  | "Electrical & Electronics"
  | "Computer Science & AI"
  | "Earth & Geospatial Sciences"
  | "General Engineering & Applied Sciences";

export const ENGINEERING_BRANCHES: EngineeringBranch[] = [
  "Civil & Infrastructure",
  "Mechanical & Aerospace",
  "Electrical & Electronics",
  "Computer Science & AI",
  "Earth & Geospatial Sciences",
  "General Engineering & Applied Sciences",
];

/**
 * Future-ready discipline mapping that expands beyond engineering without breaking legacy branch keys.
 */
export const DISCIPLINE_TRACKS: Array<{ branch: EngineeringBranch; label: string }> = [
  { branch: "Civil & Infrastructure", label: "Infrastructure & Built Systems" },
  { branch: "Mechanical & Aerospace", label: "Mechanics, Energy & Robotics" },
  { branch: "Electrical & Electronics", label: "Circuits, Signals & Instrumentation" },
  { branch: "Computer Science & AI", label: "Computation, Data & AI" },
  { branch: "Earth & Geospatial Sciences", label: "Earth, Climate & Geospatial" },
  { branch: "General Engineering & Applied Sciences", label: "Applied Sciences & Interdisciplinary" },
];

export type ExamCalendarItem = {
  id: string;
  examName: string;
  conductingBody: string;
  branch: EngineeringBranch;
  department: string;
  notificationDate: string;
  applicationWindow: string;
  examDate: string;
  examIsoDate?: string;
  applicationCloseIso?: string;
  applicationClosed?: boolean;
  expectedNextNotice?: string;
  officialUrl: string;
  pastPapersUrl?: string;
  status:
    | "Active Registration"
    | "Exam Upcoming"
    | "Admit Card / City Slip"
    | "Closed · Next Cycle Expected"
    | "Upcoming Announcement"
    | "Date Announced"
    | "Admit Card Released";
  eligibility: string;
  notes: string;
};

type OpportunityType =
  | "Research Fellowship"
  | "Industrial Internship"
  | "Hackathon & Competition"
  | "University / College Event"
  | "Scholarship"
  | "Exhibition";

export type OpportunityItem = {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  branch: EngineeringBranch;
  department: string;
  specialization: string;
  stipendOrPrize: string;
  location: string;
  mode: "On-site" | "Remote" | "Hybrid";
  deadline: string;
  /** Optional ISO date (YYYY-MM-DD) used for deterministic urgency sorting & auto-archiving */
  deadlineIso?: string;
  isRolling?: boolean;
  applicationStatus?: "Open" | "Upcoming / Tentative" | "Closed";
  officialUrl: string;
  verified: boolean;
  eligibility: string;
  description: string;
};

export type StudyCodeItem = {
  id: string;
  codeName: string; // e.g. "IS 456:2000"
  standardBody: "BIS (Indian Standards)" | "IRC (Indian Roads Congress)" | "Eurocode" | "ASTM" | "ISO";
  branch: EngineeringBranch;
  department: string;
  title: string;
  scopeSummary: string;
  keyClauses: { clause: string; title: string; summary: string }[];
  downloadUrl?: string;
  verifiableRefUrl: string;
};

export type HandbookItem = {
  id: string;
  title: string;
  branch: EngineeringBranch;
  department: string;
  authorOrBody: string;
  edition: string;
  description: string;
  chapters: { title: string; pages: string; summary: string }[];
  keyFormulas: string[];
  readTime: string;
  pdfUrl?: string;
};

export type GlossaryItem = {
  id: string;
  term: string;
  symbol?: string;
  branch: EngineeringBranch;
  department: string;
  specialization: string;
  definition: string;
  formula?: string;
  siUnit?: string;
  misconception?: string;
  significance: string;
  studioSlug?: string;
};

type AutoCalculatorId =
  | "mannings_flow"
  | "concrete_moment"
  | "column_buckling"
  | "reynolds_pipe"
  | "earth_pressure"
  | "bayesian_inference"
  | "carnot_thermo";

type AutoCalculatorItem = {
  id: AutoCalculatorId;
  name: string;
  branch: EngineeringBranch;
  department: string;
  formula: string;
  description: string;
  inputs: { key: string; label: string; unit: string; defaultValue: number; step?: number }[];
  calculate: (inputs: Record<string, number>) => { resultKey: string; resultLabel: string; value: string; unit: string; steps: string[] };
};

// Initial Seed Data for Exam Calendars (Verified 2026-2027 Cycles as of 31 Dec 2026)
const DEFAULT_EXAM_CALENDARS: ExamCalendarItem[] = [
  {
    id: "cal_barc_oces_2027",
    examName: "BARC OCES / DGFS 2027 Scientific Officers",
    conductingBody: "Bhabha Atomic Research Centre (BARC)",
    branch: "General Engineering & Applied Sciences",
    department: "Mechanical, Chemical, Civil, Electrical, Electronics, Computer Science, Physics",
    notificationDate: "15 December 2026",
    applicationWindow: "15 Dec 2026 – 12 Jan 2027",
    applicationCloseIso: "2027-01-12",
    applicationClosed: false,
    examDate: "13 & 14 March 2027",
    examIsoDate: "2027-03-13",
    expectedNextNotice: "Correction Window: 22–27 Jan 2027 · GATE Score Upload: 26–31 Mar 2027",
    officialUrl: "https://www.barcocesexam.in/",
    pastPapersUrl: "https://www.barc.gov.in",
    status: "Active Registration",
    eligibility: "B.E./B.Tech or M.Sc with minimum 60% marks, or valid GATE 2026/2027 score.",
    notes: "Direct absorption as Group A Gazetted Scientific Officer across DAE research centres.",
  },
  {
    id: "cal_ese_2027",
    examName: "UPSC ESE / IES 2027 (Engineering Services Examination)",
    conductingBody: "Union Public Service Commission (UPSC)",
    branch: "Civil & Infrastructure",
    department: "Civil, Mechanical, Electrical, Electronics & Telecom Engineering",
    notificationDate: "16 September 2026",
    applicationWindow: "16 Sep 2026 – 06 Oct 2026",
    applicationClosed: true,
    examDate: "Prelims: 31 Jan 2027 | Mains: 18 Jun 2027",
    examIsoDate: "2027-01-31",
    expectedNextNotice: "ESE 2028 Notification Expected: Sep 2027",
    officialUrl: "https://upsc.gov.in",
    pastPapersUrl: "https://www.upsc.gov.in/examinations/previous-question-papers",
    status: "Exam Upcoming",
    eligibility: "Engineering degree in CE, ME, EE, or E&T branches (Age 21–30 years).",
    notes: "Prelims Paper I (9:30–11:30 AM) & Paper II (2:00–5:00 PM) scheduled for Sunday, 31 Jan 2027.",
  },
  {
    id: "cal_gate_2027",
    examName: "GATE 2027 (Graduate Aptitude Test in Engineering)",
    conductingBody: "IIT Madras (Organizing Institute)",
    branch: "General Engineering & Applied Sciences",
    department: "All 30 Papers (CE, ME, CS, DA, EE, EC, IN, AE, CY, PH, MA)",
    notificationDate: "02 September 2026",
    applicationWindow: "02 Sep 2026 – 12 Oct 2026",
    applicationClosed: true,
    examDate: "06, 07, 13, 14, 20 & 21 Feb 2027",
    examIsoDate: "2027-02-06",
    expectedNextNotice: "City Slip: 04 Jan 2027 · Results: 19 Mar 2027 · GATE 2028 Expected: Aug 2027",
    officialUrl: "https://gate2027.iitm.ac.in",
    pastPapersUrl: "https://gate2026.iitg.ac.in/",
    status: "Exam Upcoming",
    eligibility: "B.E./B.Tech/M.Sc/Integrated degree candidates in 3rd year or higher.",
    notes: "Mandatory qualification for M.Tech/PhD admissions at IITs/IISc/NITs and PSU recruitment.",
  },
  {
    id: "cal_ssc_je_2027",
    examName: "SSC Junior Engineer (JE) Examination (2026–27 Cycle)",
    conductingBody: "Staff Selection Commission (SSC)",
    branch: "Civil & Infrastructure",
    department: "Civil, Mechanical & Electrical Engineering",
    notificationDate: "02 September 2026 (2026 Cycle)",
    applicationWindow: "02–23 Sep 2026 (2026 Cycle Closed)",
    applicationClosed: true,
    examDate: "Paper-I Held 02–06 Nov 2026 · Paper-II Awaited",
    expectedNextNotice: "SSC JE 2027 Notification Expected: Mar–Apr 2027",
    officialUrl: "https://ssc.gov.in",
    pastPapersUrl: "https://ssc.gov.in",
    status: "Closed · Next Cycle Expected",
    eligibility: "3-year Diploma or B.E./B.Tech in Civil, Mechanical, or Electrical Engineering.",
    notes: "Recruitment to CPWD, Central Water Commission (CWC), MES, and Border Roads Organisation.",
  },
  {
    id: "cal_isro_sc_2027",
    examName: "ISRO Scientist / Engineer 'SC' (ICRB Recruitment)",
    conductingBody: "ISRO Centralised Recruitment Board (ICRB)",
    branch: "Mechanical & Aerospace",
    department: "Mechanical, Electronics, Computer Science, Civil, Electrical",
    notificationDate: "27 August 2026 (Advt. 03/2026)",
    applicationWindow: "27 Aug 2026 – 16 Sep 2026 (Closed)",
    applicationClosed: true,
    examDate: "CBT Held 29 Oct 2026 · Interviews Rolling",
    expectedNextNotice: "Next ICRB Centralized Advt Expected: Q1–Q2 2027",
    officialUrl: "https://www.isro.gov.in/Careers.html",
    pastPapersUrl: "https://www.isro.gov.in/Careers.html",
    status: "Closed · Next Cycle Expected",
    eligibility: "First-class B.E./B.Tech with minimum 65% aggregate or 6.84 CGPA.",
    notes: "Postings across VSSC Thiruvananthapuram, URSC Bengaluru, SAC Ahmedabad, and SDSC SHAR.",
  },
  {
    id: "cal_state_psc_ae_2027",
    examName: "State Engineering Services (Assistant Engineer AE) 2027",
    conductingBody: "State Public Service Commissions (UPPSC / MPSC / BPSC / KPSC)",
    branch: "Civil & Infrastructure",
    department: "PWD, Irrigation, Water Resources & Public Health Engineering",
    notificationDate: "Awaited for 2027 State Cycles",
    applicationWindow: "To Be Announced by Individual State PSCs",
    applicationClosed: false,
    examDate: "Expected Q2–Q3 2027 (State-wise)",
    expectedNextNotice: "State AE Notifications Expected: Jan–Mar 2027",
    officialUrl: "https://mpsc.gov.in",
    status: "Upcoming Announcement",
    eligibility: "B.E./B.Tech in Civil, Mechanical, or Electrical Engineering.",
    notes: "Direct recruitment to Class-II Gazetted Assistant Engineer posts in State Departments.",
  },
];

// Initial Seed Data for Opportunities (Verified Real Links & Honest Timelines)
const DEFAULT_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp_iitm_shaastra",
    title: "IIT Madras Shaastra 2027 – Technical Festival & Competitions",
    organization: "Indian Institute of Technology Madras",
    type: "University / College Event",
    branch: "General Engineering & Applied Sciences",
    department: "Multi-Disciplinary Engineering, AI & Design",
    specialization: "Technical Workshops, Robotics, Computational Challenges & Research Expo",
    stipendOrPrize: "National Prizes, Certificates & Campus Expo Access",
    location: "IIT Madras Campus, Chennai",
    mode: "On-site",
    deadline: "02 – 06 January 2027",
    deadlineIso: "2027-01-06",
    applicationStatus: "Open",
    officialUrl: "https://shaastra.org/",
    verified: true,
    eligibility: "Open to university/college students and young researchers across disciplines.",
    description: "Annual technical festival hosted at IIT Madras featuring engineering design challenges, research summits, and hands-on technical events.",
  },
  {
    id: "opp_iitr_cognizance",
    title: "IIT Roorkee Cognizance 2027 – Annual Technical Symposium",
    organization: "Indian Institute of Technology Roorkee",
    type: "University / College Event",
    branch: "Civil & Infrastructure",
    department: "Civil, Mechanical, Computing & Applied Sciences",
    specialization: "Structural Challenges, Geospatial Analytics, AI & Sustainability Tracks",
    stipendOrPrize: "Competition Grants, Fellowships & National Certificates",
    location: "IIT Roorkee Campus, Uttarakhand",
    mode: "Hybrid",
    deadline: "12 – 14 March 2027",
    deadlineIso: "2027-03-14",
    applicationStatus: "Open",
    officialUrl: "https://www.cognizance.org.in/",
    verified: true,
    eligibility: "Undergraduate & postgraduate university students; check event-wise deadlines on portal.",
    description: "IIT Roorkee's annual technical festival with multi-department competitions, problem statements, and campus workshops.",
  },
  {
    id: "opp_csir_intern",
    title: "CSIR-CRRI National Student Internship & Dissertation Training",
    organization: "Central Road Research Institute (CSIR-CRRI)",
    type: "Research Fellowship",
    branch: "Civil & Infrastructure",
    department: "Transportation, Pavement & Geotechnical Systems",
    specialization: "Highway Engineering, Soil Stabilization, Traffic Systems & GIS",
    stipendOrPrize: "Unpaid Lab Access + Official Research Certificate (6 Weeks / 6 Months)",
    location: "New Delhi",
    mode: "On-site",
    deadline: "Rolling Monthly Scrutiny (Apply Anytime)",
    isRolling: true,
    applicationStatus: "Open",
    officialUrl: "https://www.crridom.gov.in/",
    verified: true,
    eligibility: "B.Tech (after 6th sem) / M.Tech / M.Sc students applying via official HRD portal.",
    description: "Applications are scrutinized in the first week of each month for 6-week summer internships and 6-month postgraduate dissertations.",
  },
  {
    id: "opp_aicte_nip",
    title: "AICTE National Internship & Urban Learning Portal (TULIP)",
    organization: "All India Council for Technical Education (AICTE)",
    type: "Industrial Internship",
    branch: "General Engineering & Applied Sciences",
    department: "Multi-Disciplinary & Smart Cities",
    specialization: "Infrastructure, Data Analytics, Urban Systems & Manufacturing",
    stipendOrPrize: "Role-Dependent Stipend + Verified AICTE Certificate",
    location: "Across India",
    mode: "Hybrid",
    deadline: "Rolling Cohort Listings (Check Portal)",
    isRolling: true,
    applicationStatus: "Open",
    officialUrl: "https://internship.aicte-india.org/",
    verified: true,
    eligibility: "Registered Indian university and technical college students.",
    description: "Centralized public portal hosting ongoing government, municipal, PSU, and industry internships with live company deadlines.",
  },
  {
    id: "opp_iit_surge",
    title: "IIT Kanpur SURGE Summer Research Fellowship",
    organization: "Indian Institute of Technology Kanpur",
    type: "Research Fellowship",
    branch: "General Engineering & Applied Sciences",
    department: "Interdisciplinary Research & Applied Sciences",
    specialization: "Experimental & Computational Research Under IITK Faculty",
    stipendOrPrize: "Fellowship Support / Institute Slots (per cycle)",
    location: "IIT Kanpur Campus, Uttar Pradesh",
    mode: "On-site",
    deadline: "Expected Feb 2027 · Programme: 2nd wk May – 2nd wk Jul",
    applicationStatus: "Upcoming / Tentative",
    officialUrl: "https://iitk.ac.in/ooa/surge/",
    verified: true,
    eligibility: "3rd-year undergraduates with strong academic standing; await 2027 official call.",
    description: "8-week summer research programme (tentatively 2nd week of May – 2nd week of July). Applications typically open in February.",
  },
  {
    id: "opp_lt_bis",
    title: "L&T Build India Scholarship (BIS) & Project Internship",
    organization: "Larsen & Toubro Construction",
    type: "Scholarship",
    branch: "Civil & Infrastructure",
    department: "Construction Engineering & Management",
    specialization: "BIM Infrastructure Detailing, Smart Mega-Structures & EPC",
    stipendOrPrize: "100% M.Tech Tuition at IIT/NIT + ₹13,400 / month Stipend + Job Offer",
    location: "IIT Madras / IIT Delhi / NIT Trichy / NIT Surathkal + L&T Sites",
    mode: "On-site",
    deadline: "Check Official Portal for 2027 Intake",
    applicationStatus: "Upcoming / Tentative",
    officialUrl: "https://www.lntecc.com/scholarship-for-engineering-students/",
    verified: true,
    eligibility: "Final-year B.E./B.Tech Civil or Electrical Engineering candidates; verify active cycle.",
    description: "Sponsored 2-year M.Tech in Construction Technology & Management with absorption as Executive Engineer at L&T upon completion.",
  },
  {
    id: "opp_iitr_spark",
    title: "IIT Roorkee SPARK Summer Research Internship",
    organization: "Indian Institute of Technology Roorkee",
    type: "Research Fellowship",
    branch: "General Engineering & Applied Sciences",
    department: "All Engineering, Science & Architecture Departments",
    specialization: "Faculty-Mentored Summer Research",
    stipendOrPrize: "₹2,500 / week Fellowship + Campus Hostel (per norms)",
    location: "IIT Roorkee Campus",
    mode: "On-site",
    deadline: "2027 Call Expected Jan–Feb 2027",
    applicationStatus: "Upcoming / Tentative",
    officialUrl: "https://spark.iitr.ac.in/",
    verified: true,
    eligibility: "Undergraduate & integrated postgraduate students meeting CGPA cutoffs.",
    description: "Institute-wide summer research internship programme hosted by IIT Roorkee across technical and scientific departments.",
  },
  {
    id: "opp_iitm_sfp",
    title: "IIT Madras Summer Fellowship Programme (SFP)",
    organization: "Indian Institute of Technology Madras",
    type: "Research Fellowship",
    branch: "General Engineering & Applied Sciences",
    department: "Engineering, Sciences & Management",
    specialization: "2-Month Mentored Research Project",
    stipendOrPrize: "₹6,000 / month Stipend (for max 2 months)",
    location: "IIT Madras Campus, Chennai",
    mode: "On-site",
    deadline: "2027 Call Expected Feb–Mar 2027",
    applicationStatus: "Upcoming / Tentative",
    officialUrl: "https://ssp.iitm.ac.in/",
    verified: true,
    eligibility: "Pre-final year B.E./B.Tech/M.Sc students across recognized institutions.",
    description: "Two-month summer research fellowship enhancing awareness and research aptitude across engineering, sciences, and humanities.",
  },
  {
    id: "opp_sih_hackathon",
    title: "Smart India Hackathon (SIH) – National Innovation Challenge",
    organization: "Ministry of Education & AICTE",
    type: "Hackathon & Competition",
    branch: "General Engineering & Applied Sciences",
    department: "Smart Infrastructure, Disaster Resilience & AI",
    specialization: "Hardware, Software, Climate Tech & Public Systems",
    stipendOrPrize: "₹1,00,000 Cash Prize per Winning Problem Statement",
    location: "Nodal Centers Across India",
    mode: "Hybrid",
    deadline: "SIH 2026 Closed · 2027 Expected Aug–Sep 2027",
    applicationStatus: "Upcoming / Tentative",
    officialUrl: "https://www.sih.gov.in",
    verified: true,
    eligibility: "Teams of 6 college students nominated via institutional SPOCs.",
    description: "National open-innovation hackathon addressing ministerial and industrial problem statements. SIH 2027 schedule will appear on sih.gov.in.",
  },
  {
    id: "opp_iasc_srfp",
    title: "IASc–INSA–NASI Summer Research Fellowship Programme",
    organization: "Indian Academy of Sciences / INSA / NASI",
    type: "Research Fellowship",
    branch: "General Engineering & Applied Sciences",
    department: "Engineering, Earth, Physical & Life Sciences",
    specialization: "8-Week National Academy Research Fellowship",
    stipendOrPrize: "Travel + Monthly Subsistence Fellowship (per Academy norms)",
    location: "Host Research Institutes Across India",
    mode: "On-site",
    deadline: "2027 Cycle Closed (30 Nov 2026) · Results Mar–Apr 2027",
    applicationStatus: "Closed",
    officialUrl: "https://www.ias.ac.in/",
    verified: true,
    eligibility: "Students and teachers in science and engineering; 2028 applications open ~Sep 2027.",
    description: "Joint summer research fellowship by India's three national science academies. 2027 applications closed 30 Nov 2026; selections release Mar–Apr 2027.",
  },
];

// Initial Seed Data for Study Codes & Standard Specifications
const DEFAULT_STUDY_CODES: StudyCodeItem[] = [
  {
    id: "code_is_456",
    codeName: "IS 456:2000",
    standardBody: "BIS (Indian Standards)",
    branch: "Civil & Infrastructure",
    department: "Structural Engineering",
    title: "Plain and Reinforced Concrete – Code of Practice (Fourth Revision)",
    scopeSummary: "Mandatory standard for the structural design of all reinforced and prestressed concrete structures in India, formulating Limit State Design principles for flexure, shear, compression, and serviceability.",
    keyClauses: [
      { clause: "Clause 38.1", title: "Assumptions for Limit State of Collapse: Flexure", summary: "Plane sections remain plane; maximum compressive strain in concrete is 0.0035; tensile strength of concrete is ignored; parabolic-rectangular stress block with factor 0.36 fck b xu." },
      { clause: "Clause 40.1 - 40.4", title: "Design for Shear & Nominal Shear Stress (τv)", summary: "Nominal shear stress τv = Vu / (b * d). If τv < τc, provide minimum shear reinforcement. Maximum shear stress shall not exceed τc,max." },
      { clause: "Table 16 & 19", title: "Nominal Cover and Design Shear Strength of Concrete (τc)", summary: "Prescribes minimum concrete cover for mild to extreme durability exposures (20mm to 75mm) and shear strength based on 100 As / (b d)." },
      { clause: "Clause 26.5.1", title: "Minimum & Maximum Longitudinal Steel in Beams", summary: "Minimum tension steel As / (b d) = 0.85 / fy. Maximum tension steel percentage shall not exceed 4% of gross area (0.04 b D)." },
    ],
    verifiableRefUrl: "https://standardsbis.bsbedge.com",
  },
  {
    id: "code_is_1893",
    codeName: "IS 1893:2016 (Part 1)",
    standardBody: "BIS (Indian Standards)",
    branch: "Civil & Infrastructure",
    department: "Earthquake Engineering & Dynamics",
    title: "Criteria for Earthquake Resistant Design of Structures: Part 1 General Provisions & Buildings",
    scopeSummary: "Defines seismic zones II, III, IV, and V across India. Provides response spectra for rock/hard, medium, and soft soils, formulating equivalent static and response spectrum dynamic analysis methods.",
    keyClauses: [
      { clause: "Clause 6.4.2", title: "Design Horizontal Seismic Coefficient (Ah)", summary: "Ah = (Z / 2) * (I / R) * (Sa / g). Z = Zone factor (0.10 to 0.36); I = Importance factor (1.0 to 1.5); R = Response reduction factor (3 to 5); Sa/g = Spectral acceleration." },
      { clause: "Clause 7.2.1", title: "Fundamental Natural Period (Ta) of Buildings", summary: "Ta = 0.075 * h^0.75 for RC frame; Ta = 0.09 * h / sqrt(d) for infill masonry frame." },
      { clause: "Table 2", title: "Zone Factors (Z) for Seismic Zones", summary: "Zone II: 0.10 (Low) | Zone III: 0.16 (Moderate) | Zone IV: 0.24 (Severe) | Zone V: 0.36 (Very Severe)." },
    ],
    verifiableRefUrl: "https://standardsbis.bsbedge.com",
  },
  {
    id: "code_is_800",
    codeName: "IS 800:2007",
    standardBody: "BIS (Indian Standards)",
    branch: "Civil & Infrastructure",
    department: "Steel Structures & Industrial Design",
    title: "General Construction in Steel – Code of Practice (Third Revision)",
    scopeSummary: "Limit state design for structural steelwork in tension members, compression columns, flexural girders, and connections (bolted and welded) with partial safety factors.",
    keyClauses: [
      { clause: "Section 6", title: "Design of Tension Members (Gross Yielding vs Net Rupture)", summary: "Design strength Td is least of yielding of gross section Tdg = (Ag * fy) / γm0 and rupture of critical section Tdn = (0.9 * An * fu) / γm1." },
      { clause: "Section 7", title: "Design of Compression Members & Column Buckling Curves", summary: "Four buckling classes (a, b, c, d) with imperfection parameter α ranging from 0.21 to 0.76. Design compressive stress fcd governed by Perry-Robertson formula." },
      { clause: "Section 10", title: "Connections (High-Strength Friction Grip HSFG & Welded)", summary: "Shear capacity of bearing bolts Vdsb = (fub / sqrt(3)) * (nn * Anb + ns * Asb) / γmb." },
    ],
    verifiableRefUrl: "https://standardsbis.bsbedge.com",
  },
  {
    id: "code_irc_112",
    codeName: "IRC:112-2020",
    standardBody: "IRC (Indian Roads Congress)",
    branch: "Civil & Infrastructure",
    department: "Bridge Engineering",
    title: "Code of Practice for Concrete Road Bridges (Limit State Method)",
    scopeSummary: "Comprehensive Indian bridge code aligning with international Eurocode principles for prestressed, precast, and in-situ highway bridge superstructures and substructures.",
    keyClauses: [
      { clause: "Section 6", title: "Material Properties & Design Compressive Strengths", summary: "Characteristic compressive strength fck up to M90 grade. Design fatigue verification of reinforcement under cyclical vehicular axle loads." },
      { clause: "Section 10", title: "Ultimate Limit State of Shear & Torsion in Box Girders", summary: "Variable angle truss model with inclination θ between concrete compression struts and longitudinal bridge axis (21.8° ≤ θ ≤ 45°)." },
    ],
    verifiableRefUrl: "https://irc.nic.in",
  },
];

// Initial Seed Data for Engineering Handbooks
const DEFAULT_HANDBOOKS: HandbookItem[] = [
  {
    id: "hb_civil_formula",
    title: "TerraMatrix Civil & Structural Engineering Ready Reference Handbook",
    branch: "Civil & Infrastructure",
    department: "Structural, Geotechnical & Hydraulics",
    authorOrBody: "TerraMatrix Academy Academic Editorial Council",
    edition: "2026 Comprehensive Edition",
    description: "Compact authoritative field handbook assembling fundamental governing equations, design shortcuts, IS code tables, and typical structural cross-sections for practicing engineers.",
    chapters: [
      { title: "Chapter 1: Beam Deflection & Moment Coefficients", pages: "1–24", summary: "Standard loading cases, conjugate beam theorems, moment distribution distribution factors, and continuous span moment envelopes." },
      { title: "Chapter 2: Geotechnical Bearing Capacity & Earth Pressure", pages: "25–52", summary: "Terzaghi and Meyerhof bearing capacity factors (Nc, Nq, Nγ), Hansen shape and depth corrections, Rankine & Coulomb active and passive earth pressure." },
      { title: "Chapter 3: Open Channel & Hydraulic Jump Formulation", pages: "53–82", summary: "Manning's steady uniform flow, critical flow depth yc = (q^2 / g)^(1/3), conjugate depths y2/y1 relation, and energy dissipation in stilling basins." },
      { title: "Chapter 4: Seismic Base Shear & Detailing Rules", pages: "83–118", summary: "IS 13920 ductile detailing for beams, columns, joints, shear walls, and lap length requirements." },
    ],
    keyFormulas: [
      "δ_max = (5 * w * L^4) / (384 * E * I) [Simply Supported UDL]",
      "q_ult = c*Nc + q*Nq + 0.5*γ*B*Nγ [Terzaghi General Bearing]",
      "Q = (1/n) * A * R^(2/3) * S^(1/2) [Manning's Discharge]",
      "V_b = Ah * W = (Z * I * Sa / (2 * R * g)) * W [Seismic Base Shear]",
    ],
    readTime: "45 min read",
  },
  {
    id: "hb_comp_mechanics",
    title: "Applied Computational Engineering & Scientific Python Handbook",
    branch: "Computer Science & AI",
    department: "Computational Mechanics & Applied Mathematics",
    authorOrBody: "Computational Engineering Group",
    edition: "v3.2 Digital Edition",
    description: "Concise practitioner handbook detailing the translation of partial differential equations into discretized finite element matrices and Python solver algorithms.",
    chapters: [
      { title: "Chapter 1: Matrix Stiffness Formulations", pages: "1–32", summary: "Element stiffness matrix [k] for 1D bar, 2D truss, beam element, and transformation matrices [T]." },
      { title: "Chapter 2: Numerical Integration & Gauss Quadrature", pages: "33–58", summary: "1-point, 2-point, and 3-point Gauss-Legendre quadrature rules for evaluating stiffness integrals over isoparametric domains." },
      { title: "Chapter 3: Non-linear Solvers & Newton-Raphson", pages: "59–90", summary: "Iterative tangent stiffness update, residual force vector {R} = {P} - {F_int}, and convergence criteria." },
    ],
    keyFormulas: [
      "[K]{U} = {F} [Global Finite Element Equilibrium]",
      "[k] = (A * E / L) * [[1, -1], [-1, 1]] [1D Bar Stiffness]",
      "x_{n+1} = x_n - f(x_n) / f'(x_n) [Newton-Raphson Step]",
    ],
    readTime: "35 min read",
  },
  {
    id: "hb_geospatial_guide",
    title: "Geospatial Intelligence, Spatial SQL & Satellite Remote Sensing Handbook",
    branch: "Earth & Geospatial Sciences",
    department: "Geomatics & Spatial Analytics",
    authorOrBody: "Geospatial Intelligence Unit",
    edition: "2026 Edition",
    description: "Practical field guide for processing Sentinel and Landsat multispectral bands, generating digital elevation models (DEM), and querying PostGIS databases.",
    chapters: [
      { title: "Chapter 1: Coordinate Reference Systems & Projections", pages: "1–20", summary: "WGS 84 (EPSG:4326), Universal Transverse Mercator (UTM), geoid undulations, and datum transformations." },
      { title: "Chapter 2: Multispectral Indices (NDVI, NDWI, MNDWI)", pages: "21–48", summary: "Band math algorithms: NDVI = (NIR - Red) / (NIR + Red) for vegetative biomass; NDWI for surface water delineation." },
      { title: "Chapter 3: Terrain Analysis from LiDAR & Photogrammetry", pages: "49–75", summary: "Slope, aspect, flow accumulation, watershed catchment delineation, and D8 flow routing algorithms." },
    ],
    keyFormulas: [
      "NDVI = (Band_NIR - Band_Red) / (Band_NIR + Band_Red)",
      "MNDWI = (Band_Green - Band_SWIR) / (Band_Green + Band_SWIR)",
      "S = sqrt((dz/dx)^2 + (dz/dy)^2) [Terrain Gradient Slope]",
    ],
    readTime: "30 min read",
  },
];

// Initial Seed Data for Dynamic React Concept Dictionary
const DEFAULT_GLOSSARIES: GlossaryItem[] = [
  {
    id: "gl_ah_seismic",
    term: "Design Horizontal Seismic Coefficient (Ah)",
    symbol: "Ah",
    branch: "Civil & Infrastructure",
    department: "Earthquake & Structural Dynamics",
    specialization: "IS 1893 Seismic Force Evaluation",
    definition: "Dimensionless seismic acceleration factor scaling total seismic weight W into equivalent static lateral base shear VB for earthquake-resistant building frames.",
    formula: "$$A_h = \\frac{Z}{2}\\frac{I}{R}\\frac{S_a}{g}$$",
    siUnit: "Dimensionless",
    misconception: "Forgetting the factor of 2 in Z/2 (DBE vs MCE) or using bare-frame Ta when masonry infills stiffen the frame.",
    significance: "Governs lateral storey shears, overturning moments, and inter-storey drift checks in multi-storey structures.",
    studioSlug: "seismic-ductile-detailing",
  },
  {
    id: "gl_effective_stress",
    term: "Terzaghi Effective Stress",
    symbol: "σ'",
    branch: "Civil & Infrastructure",
    department: "Geotechnical & Foundation Engineering",
    specialization: "Consolidation & Shear Strength",
    definition: "Intergranular skeleton stress transmitted across soil solid contacts, governing compression, settlement, and Mohr-Coulomb shear resistance.",
    formula: "$$\\sigma' = \\sigma - u$$",
    siUnit: "kPa (kN/m²)",
    misconception: "Treating total stress σ as strength capacity when rising groundwater or seismic pore pressures spike u.",
    significance: "Controls shallow/deep foundation bearing capacity, slope stability, and liquefaction susceptibility.",
    studioSlug: "terzaghi-consolidation-liquefaction",
  },
  {
    id: "gl_hydraulic_jump",
    term: "Hydraulic Jump & Froude Number",
    symbol: "Fr",
    branch: "Civil & Infrastructure",
    department: "Water Resources & Hydraulics",
    specialization: "Spillway & Open-Channel Flow",
    definition: "Sudden turbulent transition from high-velocity supercritical flow (Fr > 1) to deep subcritical flow (Fr < 1), dissipating kinetic head inside stilling basins.",
    formula: "$$Fr = \\frac{V}{\\sqrt{g\\,y}}, \\quad \\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8Fr_1^2} - 1\\right)$$",
    siUnit: "Dimensionless (Fr); m (y)",
    misconception: "Applying Bernoulli's Energy equation across a jump instead of Momentum conservation.",
    significance: "Essential at dam spillway toes and barrages to prevent downstream riverbed scour.",
    studioSlug: "open-channel-hydraulic-jump",
  },
  {
    id: "gl_shear_lag",
    term: "Shear Lag Effect",
    symbol: "beff / b",
    branch: "Civil & Infrastructure",
    department: "Structural Engineering",
    specialization: "Steel & Composite Bridges",
    definition: "Non-uniform distribution of longitudinal flexural normal stress across wide flanges or box-girder decks due to in-plane shear flexibility.",
    formula: "$$\\sigma_{\\max} > \\sigma_{\\text{avg}} \\implies b_{\\text{eff}} < b_{\\text{actual}}$$",
    siUnit: "MPa (N/mm²)",
    misconception: "Assuming Euler-Bernoulli uniform flange stress across ultra-wide deck slabs without reducing effective flange width.",
    significance: "Prevents premature web-flange fatigue and yielding in long-span highway box girders (IS 800 / IRC 112).",
    studioSlug: "seismic-ductile-detailing",
  },
  {
    id: "gl_liquefaction",
    term: "Soil Liquefaction (Cyclic Mobility)",
    symbol: "u → σ",
    branch: "Civil & Infrastructure",
    department: "Geotechnical Earthquake Engineering",
    specialization: "Ground Improvement & Foundations",
    definition: "Rapid loss of shear stiffness and bearing strength in saturated loose sands when earthquake cyclic shaking elevates pore water pressure to equal total overburden stress.",
    formula: "$$\\sigma' = \\sigma - u \\to 0$$",
    siUnit: "kPa",
    misconception: "Assuming dense clays liquefy identically to loose saturated uniform fine sands.",
    significance: "Drives foundation settlement, sand boils, and quay-wall lateral spreading checks in Seismic Zones III–V.",
    studioSlug: "terzaghi-consolidation-liquefaction",
  },
  {
    id: "gl_insar",
    term: "Interferometric Synthetic Aperture Radar (InSAR)",
    symbol: "Δφdef",
    branch: "Earth & Geospatial Sciences",
    department: "Remote Sensing & Geodesy",
    specialization: "Millimeter Deformation Monitoring",
    definition: "Active microwave satellite technique measuring millimeter-scale ground, dam, or bridge motion by differencing radar phase across repeat SAR passes.",
    formula: "$$\\Delta R = \\frac{\\lambda}{4\\pi}\\Delta\\phi_{\\text{def}}$$",
    siUnit: "mm displacement",
    misconception: "Assuming InSAR directly measures vertical drop rather than 1D Line-of-Sight projection.",
    significance: "Enables all-weather deformation monitoring of dams, landslides, and urban subsidence.",
    studioSlug: "sar-insar-earth-observation",
  },
  {
    id: "gl_mndwi",
    term: "Modified Normalized Difference Water Index (MNDWI)",
    symbol: "MNDWI",
    branch: "Earth & Geospatial Sciences",
    department: "Multispectral Earth Observation",
    specialization: "Flood & Surface Water Mapping",
    definition: "Normalized ratio of Green and Short-Wave Infrared (SWIR) reflectance bands engineered to isolate surface water while suppressing built-up urban glare.",
    formula: "$$MNDWI = \\frac{\\rho_{\\text{Green}} - \\rho_{\\text{SWIR}}}{\\rho_{\\text{Green}} + \\rho_{\\text{SWIR}}}$$",
    siUnit: "[-1, +1]",
    misconception: "Using Green-NIR NDWI alone over cities where roofs mimic positive water index values.",
    significance: "Core remote sensing algorithm for floodplain delineation and reservoir volume tracking.",
    studioSlug: "sar-insar-earth-observation",
  },
  {
    id: "gl_pinn",
    term: "Physics-Informed Neural Network (PINN)",
    symbol: "L_PDE",
    branch: "Computer Science & AI",
    department: "Scientific Machine Learning",
    specialization: "Neural PDE Surrogates",
    definition: "Neural solver trained with automatic differentiation to minimize both measurement mismatch and differential equation residuals inside the loss objective.",
    formula: "$$\\mathcal{L} = \\mathcal{L}_{\\text{data}} + \\lambda\\|\\mathcal{N}[u_\\theta]\\|^2$$",
    siUnit: "Dimensionless",
    misconception: "Using ReLU activations on 2nd-order PDEs where second derivatives vanish identically.",
    significance: "Bridges sparse field sensors with conservation equations in fluid mechanics, heat transfer, and solids.",
    studioSlug: "pinn-scientific-ml",
  },
  {
    id: "gl_condition_number",
    term: "Matrix Condition Number",
    symbol: "κ(A)",
    branch: "Computer Science & AI",
    department: "Numerical Linear Algebra",
    specialization: "Stiffness Solvers & Stability",
    definition: "Ratio of largest to smallest singular values quantifying how badly rounding errors or noisy boundary data amplify when solving Ax = b.",
    formula: "$$\\kappa(A) = \\|A\\|\\|A^{-1}\\| = \\frac{\\sigma_{\\max}}{\\sigma_{\\min}}$$",
    siUnit: "Ratio ≥ 1",
    misconception: "Equating small determinant |det(A)| with ill-conditioning—scaled identity matrices can have tiny determinant yet κ = 1.",
    significance: "Guides preconditioning of large finite-element and CFD linear systems.",
    studioSlug: "pinn-scientific-ml",
  },
  {
    id: "gl_reynolds_number",
    term: "Reynolds Number",
    symbol: "Re",
    branch: "Mechanical & Aerospace",
    department: "Fluid Mechanics & Aerodynamics",
    specialization: "Pipe Flow & Boundary Layers",
    definition: "Dimensionless ratio of fluid inertial forces to viscous forces classifying flow between laminar (Re < 2100 in pipes) and turbulent regimes.",
    formula: "$$Re = \\frac{\\rho V D}{\\mu} = \\frac{V D}{\\nu}$$",
    siUnit: "Dimensionless",
    misconception: "Using internal pipe laminar-turbulent threshold (2100) for external flow over a flat plate (~5×10⁵).",
    significance: "Governs Darcy-Weisbach friction, drag coefficients, and heat convection correlations.",
    studioSlug: "open-channel-hydraulic-jump",
  },
];

// Interactive Auto Calculators
const DEFAULT_CALCULATORS: AutoCalculatorItem[] = [
  {
    id: "mannings_flow",
    name: "Manning's Open Channel Flow Calculator",
    branch: "Civil & Infrastructure",
    department: "Hydraulics & Water Resources",
    formula: "Q = (1/n) * A * R^(2/3) * S^(1/2)",
    description: "Computes steady uniform open-channel discharge (Q), mean velocity (V), and hydraulic radius (R) for rectangular and trapezoidal canals.",
    inputs: [
      { key: "bottomWidth", label: "Bottom Width (b)", unit: "m", defaultValue: 4.0, step: 0.1 },
      { key: "waterDepth", label: "Flow Depth (y)", unit: "m", defaultValue: 1.5, step: 0.05 },
      { key: "sideSlope", label: "Side Slope (z:1, Horiz:Vert)", unit: "z", defaultValue: 1.5, step: 0.1 },
      { key: "bedSlope", label: "Bed Slope (S0)", unit: "m/m", defaultValue: 0.001, step: 0.0001 },
      { key: "roughness", label: "Manning's n", unit: "-", defaultValue: 0.015, step: 0.001 },
    ],
    calculate: (inputs) => {
      const b = inputs.bottomWidth || 4;
      const y = inputs.waterDepth || 1.5;
      const z = inputs.sideSlope || 0;
      const S = inputs.bedSlope || 0.001;
      const n = inputs.roughness || 0.015;

      const A = (b + z * y) * y;
      const P = b + 2 * y * Math.sqrt(1 + z * z);
      const R = A / P;
      const V = (1 / n) * Math.pow(R, 2 / 3) * Math.sqrt(S);
      const Q = A * V;
      const Fr = V / Math.sqrt(9.81 * (A / (b + 2 * z * y)));

      return {
        resultKey: "discharge",
        resultLabel: "Volumetric Discharge (Q)",
        value: Q.toFixed(3),
        unit: "m³/s",
        steps: [
          `Flow Area (A) = (b + z*y)*y = (${b} + ${z}*${y})*${y} = ${A.toFixed(3)} m²`,
          `Wetted Perimeter (P) = b + 2*y*sqrt(1 + z²) = ${P.toFixed(3)} m`,
          `Hydraulic Radius (R) = A / P = ${R.toFixed(3)} m`,
          `Mean Velocity (V) = (1/n) * R^(2/3) * S^(1/2) = ${V.toFixed(3)} m/s`,
          `Froude Number (Fr) = ${Fr.toFixed(2)} (${Fr < 1 ? "Subcritical tranquil flow" : "Supercritical rapid flow"})`,
        ],
      };
    },
  },
  {
    id: "concrete_moment",
    name: "IS 456 RC Beam Moment Capacity (Mu)",
    branch: "Civil & Infrastructure",
    department: "Structural Engineering",
    formula: "Mu = 0.87 * fy * Ast * d * [1 - (Ast * fy) / (b * d * fck)]",
    description: "Evaluates the ultimate limit state flexural moment resistance (Mu) of a singly reinforced rectangular concrete beam according to IS 456:2000 Clause 38 & G-1.1.",
    inputs: [
      { key: "width", label: "Beam Width (b)", unit: "mm", defaultValue: 250, step: 10 },
      { key: "effDepth", label: "Effective Depth (d)", unit: "mm", defaultValue: 450, step: 10 },
      { key: "fck", label: "Concrete Grade (fck)", unit: "MPa", defaultValue: 25, step: 5 },
      { key: "fy", label: "Steel Yield (fy)", unit: "MPa", defaultValue: 500, step: 85 },
      { key: "ast", label: "Tension Steel (Ast)", unit: "mm²", defaultValue: 942, step: 50 },
    ],
    calculate: (inputs) => {
      const b = inputs.width || 250;
      const d = inputs.effDepth || 450;
      const fck = inputs.fck || 25;
      const fy = inputs.fy || 500;
      const Ast = inputs.ast || 942;

      // Limiting depth factor
      let xu_max_factor = 0.48; // Fe 415
      if (fy >= 500) xu_max_factor = 0.46;
      if (fy <= 250) xu_max_factor = 0.53;
      const xu_max = xu_max_factor * d;

      // Actual neutral axis depth xu
      const xu = (0.87 * fy * Ast) / (0.36 * fck * b);
      const isUnderReinforced = xu <= xu_max;

      const Mu = isUnderReinforced
        ? 0.87 * fy * Ast * d * (1 - (Ast * fy) / (b * d * fck))
        : 0.36 * (xu_max / d) * (1 - 0.42 * (xu_max / d)) * b * d * d * fck;
      const Mu_kNm = Mu / 1e6;

      return {
        resultKey: "moment",
        resultLabel: "Ultimate Moment Capacity (Mu)",
        value: Mu_kNm.toFixed(2),
        unit: "kN·m",
        steps: [
          `Neutral Axis Depth (xu) = (0.87 * ${fy} * ${Ast}) / (0.36 * ${fck} * ${b}) = ${xu.toFixed(1)} mm`,
          `Limiting Depth (xu,max) = ${xu_max_factor} * ${d} = ${xu_max.toFixed(1)} mm`,
          `Section Classification: ${isUnderReinforced ? "Under-Reinforced Section (Ductile Failure - Desirable)" : "Over-Reinforced (Capacity Capped at Balanced Limit)"}`,
          `Mu = ${Mu_kNm.toFixed(2)} kN·m`,
        ],
      };
    },
  },
  {
    id: "column_buckling",
    name: "Euler Critical Buckling Load for Columns",
    branch: "Civil & Infrastructure",
    department: "Structural Mechanics",
    formula: "Pcr = (π² * E * I) / Le²",
    description: "Calculates the theoretical Euler elastic buckling load (Pcr) and critical compressive stress for slender structural columns with various end support conditions.",
    inputs: [
      { key: "length", label: "Column Length (L)", unit: "m", defaultValue: 3.5, step: 0.1 },
      { key: "youngsModulus", label: "Elastic Modulus (E)", unit: "GPa", defaultValue: 200, step: 10 },
      { key: "momentInertia", label: "Moment of Inertia (I_min)", unit: "cm⁴", defaultValue: 850, step: 20 },
      { key: "endCondition", label: "End Fixity (1: Pinned-Pinned, 2: Fixed-Free, 3: Fixed-Fixed, 4: Fixed-Pinned)", unit: "Type", defaultValue: 1, step: 1 },
      { key: "area", label: "Cross-Section Area (A)", unit: "cm²", defaultValue: 45, step: 1 },
    ],
    calculate: (inputs) => {
      const L = inputs.length || 3.5;
      const E = (inputs.youngsModulus || 200) * 1e9; // Pa
      const I = (inputs.momentInertia || 850) * 1e-8; // m^4
      const A = (inputs.area || 45) * 1e-4; // m^2
      const condition = Math.round(inputs.endCondition || 1);

      let effectiveFactor = 1.0;
      let conditionLabel = "Both Ends Pinned / Hinged";
      if (condition === 2) { effectiveFactor = 2.0; conditionLabel = "One End Fixed, Other Free (Cantilever)"; }
      else if (condition === 3) { effectiveFactor = 0.5; conditionLabel = "Both Ends Fixed"; }
      else if (condition === 4) { effectiveFactor = 0.7; conditionLabel = "One End Fixed, Other Pinned"; }

      const Le = effectiveFactor * L;
      const Pcr = (Math.PI * Math.PI * E * I) / (Le * Le);
      const Pcr_kN = Pcr / 1000;
      const r = Math.sqrt(I / A);
      const slenderness = Le / r;
      const stress_MPa = (Pcr / A) / 1e6;

      return {
        resultKey: "buckling_load",
        resultLabel: "Critical Buckling Load (Pcr)",
        value: Pcr_kN.toFixed(1),
        unit: "kN",
        steps: [
          `Support Condition: ${conditionLabel} (Effective Length Factor = ${effectiveFactor})`,
          `Effective Length (Le) = ${effectiveFactor} * ${L} = ${Le.toFixed(2)} m`,
          `Radius of Gyration (r) = sqrt(I / A) = ${(r * 100).toFixed(2)} cm`,
          `Slenderness Ratio (λ) = Le / r = ${slenderness.toFixed(1)}`,
          `Critical Compressive Stress (σ_cr) = ${stress_MPa.toFixed(1)} MPa`,
        ],
      };
    },
  },
  {
    id: "reynolds_pipe",
    name: "Reynolds Number & Flow Regime Calculator",
    branch: "Mechanical & Aerospace",
    department: "Fluid Mechanics",
    formula: "Re = (ρ * v * D) / μ",
    description: "Determines whether fluid flow in a conduit or pipeline is laminar, critical, or turbulent, and calculates the Darcy-Weisbach friction factor.",
    inputs: [
      { key: "pipeDiameter", label: "Pipe Diameter (D)", unit: "mm", defaultValue: 100, step: 10 },
      { key: "velocity", label: "Flow Velocity (v)", unit: "m/s", defaultValue: 1.2, step: 0.1 },
      { key: "fluidDensity", label: "Fluid Density (ρ)", unit: "kg/m³", defaultValue: 1000, step: 10 },
      { key: "dynamicViscosity", label: "Dynamic Viscosity (μ)", unit: "mPa·s", defaultValue: 1.0, step: 0.1 },
    ],
    calculate: (inputs) => {
      const D = (inputs.pipeDiameter || 100) / 1000;
      const v = inputs.velocity || 1.2;
      const rho = inputs.fluidDensity || 1000;
      const mu = (inputs.dynamicViscosity || 1.0) * 1e-3;

      const Re = (rho * v * D) / mu;
      let regime = "Laminar Flow (Re < 2000)";
      let frictionFactor = 64 / Math.max(1, Re);
      if (Re >= 2000 && Re <= 4000) {
        regime = "Transitional Flow (2000 ≤ Re ≤ 4000)";
        frictionFactor = 0.032;
      } else if (Re > 4000) {
        regime = "Fully Turbulent Flow (Re > 4000)";
        // Blasius formula for smooth pipe
        frictionFactor = 0.3164 / Math.pow(Re, 0.25);
      }

      return {
        resultKey: "reynolds",
        resultLabel: "Reynolds Number (Re)",
        value: Math.round(Re).toLocaleString(),
        unit: "-",
        steps: [
          `Pipe Diameter (D) = ${D} m, Velocity = ${v} m/s`,
          `Fluid Density (ρ) = ${rho} kg/m³, Viscosity (μ) = ${(mu * 1000).toFixed(2)} mPa·s`,
          `Flow Regime: ${regime}`,
          `Darcy-Weisbach Friction Factor (f) ≈ ${frictionFactor.toFixed(4)}`,
        ],
      };
    },
  },
  {
    id: "bayesian_inference",
    name: "Bayesian Beta-Binomial & Sample Precision Estimator",
    branch: "General Engineering & Applied Sciences",
    department: "Quantitative Methods & Statistics",
    formula: "E[p | k, n] = (α₀ + k) / (α₀ + β₀ + n),  SE = √(p̂(1 - p̂) / n)",
    description: "Evaluates the conjugate Beta posterior mean, 95% normal-approx credible interval, and required 4× scaling check for experimental or field proportion studies.",
    inputs: [
      { key: "alpha0", label: "Prior Alpha (α₀)", unit: "-", defaultValue: 2, step: 0.5 },
      { key: "beta0", label: "Prior Beta (β₀)", unit: "-", defaultValue: 2, step: 0.5 },
      { key: "successes", label: "Observed Successes (k)", unit: "count", defaultValue: 18, step: 1 },
      { key: "trials", label: "Total Observations (n)", unit: "count", defaultValue: 25, step: 1 },
    ],
    calculate: (inputs) => {
      const a0 = Math.max(0.1, inputs.alpha0 ?? 2);
      const b0 = Math.max(0.1, inputs.beta0 ?? 2);
      const n = Math.max(1, Math.round(inputs.trials ?? 25));
      const k = Math.min(n, Math.max(0, Math.round(inputs.successes ?? 18)));

      const aPost = a0 + k;
      const bPost = b0 + (n - k);
      const total = aPost + bPost;
      const mean = aPost / total;
      const sd = Math.sqrt((mean * (1 - mean)) / (total + 1));
      const ciLow = Math.max(0, mean - 1.96 * sd);
      const ciHigh = Math.min(1, mean + 1.96 * sd);

      return {
        resultKey: "posterior_mean",
        resultLabel: "Posterior Success Rate E[p | data]",
        value: (mean * 100).toFixed(2),
        unit: "%",
        steps: [
          `Posterior Parameters: α_post = ${a0} + ${k} = ${aPost.toFixed(1)}, β_post = ${b0} + ${n - k} = ${bPost.toFixed(1)}`,
          `Posterior Mean = ${aPost.toFixed(1)} / ${total.toFixed(1)} = ${(mean * 100).toFixed(2)}% (vs raw MLE ${((k / n) * 100).toFixed(2)}%)`,
          `Posterior Std. Dev. ≈ ${(sd * 100).toFixed(2)}%`,
          `Approx. 95% Credible Interval = [${(ciLow * 100).toFixed(1)}%, ${(ciHigh * 100).toFixed(1)}%]`,
        ],
      };
    },
  },
  {
    id: "carnot_thermo",
    name: "Carnot Efficiency & Reversible Heat Pump COP",
    branch: "Mechanical & Aerospace",
    department: "Thermodynamics & Energy Systems",
    formula: "η_max = 1 - (TL / TH),  COP_R = TL / (TH - TL),  COP_HP = COP_R + 1",
    description: "Computes absolute Kelvin reservoir temperatures, Second-Law Carnot engine thermal efficiency bounds, and maximum refrigeration/heat-pump Coefficients of Performance.",
    inputs: [
      { key: "tHot", label: "Hot Reservoir Temp (TH)", unit: "°C", defaultValue: 627, step: 10 },
      { key: "tCold", label: "Cold Reservoir Temp (TL)", unit: "°C", defaultValue: 27, step: 5 },
      { key: "qIn", label: "Heat Input Rate (Q_H)", unit: "kW", defaultValue: 100, step: 10 },
    ],
    calculate: (inputs) => {
      const thC = inputs.tHot ?? 627;
      const tlC = Math.min(thC - 1, inputs.tCold ?? 27);
      const qH = Math.max(0, inputs.qIn ?? 100);
      const th = Math.max(1, thC + 273.15);
      const tl = Math.max(1, tlC + 273.15);

      const eta = Math.max(0, 1 - tl / th);
      const copR = tl / Math.max(1, th - tl);
      const copHP = copR + 1;
      const wMax = eta * qH;

      return {
        resultKey: "carnot_eff",
        resultLabel: "Maximum Carnot Thermal Efficiency",
        value: (eta * 100).toFixed(2),
        unit: "%",
        steps: [
          `Absolute Temperatures: TH = ${th.toFixed(2)} K, TL = ${tl.toFixed(2)} K`,
          `Carnot Efficiency Limit η_max = 1 − (${tl.toFixed(2)} / ${th.toFixed(2)}) = ${(eta * 100).toFixed(2)}%`,
          `Max Reversible Power Output W_net,max = ${wMax.toFixed(2)} kW for Q_H = ${qH} kW`,
          `Reversible Cycles: COP_Refrigerator = ${copR.toFixed(2)}, COP_HeatPump = ${copHP.toFixed(2)}`,
        ],
      };
    },
  },
];

export const AUTO_CALCULATORS = DEFAULT_CALCULATORS;
export type AutoCalculator = (typeof DEFAULT_CALCULATORS)[number];

// Helper functions for storage and persistence
const KH_SEED_VERSION = "v3_2027";

export function getCalendarUrgency(item: ExamCalendarItem): {
  label: string;
  tone: "gold" | "green" | "neutral";
} {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  if (item.applicationCloseIso && !item.applicationClosed) {
    const closeDiff = Math.ceil((new Date(item.applicationCloseIso).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (closeDiff >= 0) {
      return {
        label: closeDiff === 0 ? "Reg Closes Today" : `Reg Closes in ${closeDiff}d`,
        tone: closeDiff <= 15 ? "gold" : "green",
      };
    }
  }
  if (item.examIsoDate) {
    const examDiff = Math.ceil((new Date(item.examIsoDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (examDiff > 0) {
      return { label: `${examDiff}d to Exam`, tone: "green" };
    }
    if (examDiff === 0) return { label: "Exam Today", tone: "gold" };
  }
  if (item.status === "Closed · Next Cycle Expected") {
    return { label: "Cycle Closed · Next Expected", tone: "neutral" };
  }
  return { label: item.status, tone: "neutral" };
}

export function loadExamCalendars(): ExamCalendarItem[] {
  try {
    const seedVer = localStorage.getItem("terramatrix_kh_seed_ver");
    const raw = localStorage.getItem("terramatrix_exam_calendars");
    if (raw && seedVer === KH_SEED_VERSION) {
      return JSON.parse(raw);
    }
    if (seedVer !== KH_SEED_VERSION) {
      localStorage.setItem("terramatrix_exam_calendars", JSON.stringify(DEFAULT_EXAM_CALENDARS));
      localStorage.setItem("terramatrix_opportunities", JSON.stringify(DEFAULT_OPPORTUNITIES));
      localStorage.setItem("terramatrix_kh_seed_ver", KH_SEED_VERSION);
    }
  } catch { /* ignore invalid JSON */ }
  return DEFAULT_EXAM_CALENDARS;
}

export function saveExamCalendars(items: ExamCalendarItem[]): void {
  localStorage.setItem("terramatrix_exam_calendars", JSON.stringify(items));
}

function getOpportunityTimestamp(item: OpportunityItem): number {
  if (item.isRolling) return Number.MAX_SAFE_INTEGER - 1;
  const raw = item.deadlineIso || item.deadline;
  const parsed = new Date(raw).getTime();
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER - 2 : parsed;
}

export function getDeadlineUrgency(item: OpportunityItem): {
  label: string;
  tone: "gold" | "green" | "neutral";
  daysLeft: number | null;
} {
  if (item.applicationStatus === "Closed") return { label: "Closed / Archive", tone: "neutral", daysLeft: null };
  if (item.applicationStatus === "Upcoming / Tentative") return { label: "Not Yet Open (Tentative)", tone: "neutral", daysLeft: null };
  if (item.isRolling) return { label: "Rolling Intake", tone: "green", daysLeft: null };
  const ts = getOpportunityTimestamp(item);
  if (ts >= Number.MAX_SAFE_INTEGER - 2) return { label: "Check Portal", tone: "neutral", daysLeft: null };
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((ts - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: "Closed / Archive", tone: "neutral", daysLeft: diffDays };
  if (diffDays === 0) return { label: "Closes Today", tone: "gold", daysLeft: 0 };
  if (diffDays <= 14) return { label: `Closes in ${diffDays}d`, tone: "gold", daysLeft: diffDays };
  return { label: `Closes in ${diffDays}d`, tone: "green", daysLeft: diffDays };
}

export function sortOpportunitiesByUrgency(items: OpportunityItem[]): OpportunityItem[] {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const todayTs = now.getTime();
  const rank = (item: OpportunityItem) => {
    if (item.applicationStatus === "Closed") return 3;
    if (item.applicationStatus === "Upcoming / Tentative") return 2;
    const ts = getOpportunityTimestamp(item);
    if (ts < todayTs) return 3;
    return 0;
  };
  return [...items].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return getOpportunityTimestamp(a) - getOpportunityTimestamp(b);
  });
}

export function loadOpportunities(): OpportunityItem[] {
  try {
    const seedVer = localStorage.getItem("terramatrix_kh_seed_ver");
    const raw = localStorage.getItem("terramatrix_opportunities");
    if (raw && seedVer === KH_SEED_VERSION) return sortOpportunitiesByUrgency(JSON.parse(raw));
    if (seedVer !== KH_SEED_VERSION) {
      localStorage.setItem("terramatrix_exam_calendars", JSON.stringify(DEFAULT_EXAM_CALENDARS));
      localStorage.setItem("terramatrix_opportunities", JSON.stringify(DEFAULT_OPPORTUNITIES));
      localStorage.setItem("terramatrix_kh_seed_ver", KH_SEED_VERSION);
    }
  } catch { /* ignore invalid JSON */ }
  return sortOpportunitiesByUrgency(DEFAULT_OPPORTUNITIES);
}

export function saveOpportunities(items: OpportunityItem[]): void {
  localStorage.setItem("terramatrix_opportunities", JSON.stringify(items));
}

export function loadStudyCodes(): StudyCodeItem[] {
  try {
    const raw = localStorage.getItem("terramatrix_study_codes");
    if (raw) return JSON.parse(raw);
  } catch { /* ignore invalid JSON */ }
  return DEFAULT_STUDY_CODES;
}

export function saveStudyCodes(items: StudyCodeItem[]): void {
  localStorage.setItem("terramatrix_study_codes", JSON.stringify(items));
}

export function loadHandbooks(): HandbookItem[] {
  try {
    const raw = localStorage.getItem("terramatrix_handbooks");
    if (raw) return JSON.parse(raw);
  } catch { /* ignore invalid JSON */ }
  return DEFAULT_HANDBOOKS;
}

export function saveHandbooks(items: HandbookItem[]): void {
  localStorage.setItem("terramatrix_handbooks", JSON.stringify(items));
}

export function loadGlossaries(): GlossaryItem[] {
  try {
    const raw = localStorage.getItem("terramatrix_glossaries");
    if (raw) return JSON.parse(raw);
  } catch { /* ignore invalid JSON */ }
  return DEFAULT_GLOSSARIES;
}

export function saveGlossaries(items: GlossaryItem[]): void {
  localStorage.setItem("terramatrix_glossaries", JSON.stringify(items));
}
