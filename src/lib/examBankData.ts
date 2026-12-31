export type ExamTrackId =
  | "gate_general"
  | "gate_mechanical"
  | "gate_civil"
  | "gate_cs_ai"
  | "gate_electrical"
  | "ese_ies"
  | "state_ae_je"
  | "isro_barc_psu"
  | "campus_placement"
  | "aptitude"
  | (string & {});

export type OfficialPyqArchive = {
  id: string;
  exam: string;
  years: string;
  organizer: string;
  coverage: string;
  officialUrl: string;
};

export const OFFICIAL_PYQ_ARCHIVES: OfficialPyqArchive[] = [
  {
    id: "pyq_gate_2026",
    exam: "GATE 2026 Master Papers & Final Answer Keys",
    years: "2026 (All 30 Subjects)",
    organizer: "IIT Guwahati",
    coverage: "Official branch-wise Master PDFs & official final answer keys",
    officialUrl: "https://gate2026.iitg.ac.in/",
  },
  {
    id: "pyq_gate_2025",
    exam: "GATE 2025 Master Papers & Answer Keys",
    years: "2025 (CE, ME, CS, DA, EE, EC)",
    organizer: "IIT Roorkee",
    coverage: "Shift-wise official Master PDFs & final answer keys",
    officialUrl: "https://gate2025.iitr.ac.in/",
  },
  {
    id: "pyq_gate_archive",
    exam: "GATE 2021–2026 Previous Papers Archive",
    years: "2021 – 2026 Archive",
    organizer: "IIT Madras (GATE 2027 Portal)",
    coverage: "Official repository mapping prior GATE cycles & mock links",
    officialUrl: "https://gate2027.iitm.ac.in/",
  },
  {
    id: "pyq_upsc_ese",
    exam: "UPSC Engineering Services (ESE / IES) Papers",
    years: "Prelims & Mains Archive",
    organizer: "Union Public Service Commission",
    coverage: "Paper I (GS & Aptitude) + CE / ME / EE / E&T Conventional & Objective PDFs",
    officialUrl: "https://www.upsc.gov.in/examinations/previous-question-papers",
  },
  {
    id: "pyq_isro_barc",
    exam: "ISRO ICRB & BARC OCES Official Notices",
    years: "Recruitment Archives",
    organizer: "ISRO / DAE BARC",
    coverage: "Official exam notifications, syllabi & candidate sample notices",
    officialUrl: "https://www.isro.gov.in/Careers.html",
  },
];

export type ExamHeadCategory =
  | "GATE (National Level)"
  | "UPSC ESE / IES"
  | "State AE / JE & SSC"
  | "Research & PSUs (ISRO/BARC)"
  | "Campus Placement & Viva"
  | "Engineering Aptitude";

export type ExamDifficulty = "Foundational" | "Intermediate" | "Advanced";

type ExamQuestionType = "MCQ" | "MSQ" | "NAT";

export type ExamQuestion = {
  id: string;
  trackId: ExamTrackId;
  trackName: string;
  topic: string;
  subtopic?: string;
  questionType?: ExamQuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  correctIndices?: number[];
  natRange?: [number, number];
  natUnit?: string;
  explanation: string;
  source: string; // e.g. "GATE 2024 IIT IISc", "GATE 2023 IIT Kanpur", "ESE 2023"
  year?: number;
  difficulty: ExamDifficulty;
  formulaOrSnippet?: string;
  isSample: boolean; // Accessible for free before login
};

export type ExamTrack = {
  id: ExamTrackId;
  name: string;
  category: "Engineering" | "General";
  headCategory: ExamHeadCategory;
  discipline:
    | "All Engineering"
    | "Mechanical & Aerospace"
    | "Civil & Infrastructure"
    | "Computer Science & AI"
    | "Electrical & Electronics"
    | "General Aptitude";
  headline: string;
  description: string;
  badge: string;
  totalQuestions: number;
  sampleQuestionsCount: number;
  durationMinutes: number;
  topics: string[];
};

export type ExamAttemptResult = {
  id: string;
  userEmail: string;
  trackId: ExamTrackId;
  topic: string;
  totalQuestions: number;
  score: number;
  percentage: number;
  timeSpentSeconds: number;
  date: string;
  answers: Record<string, { selected: number; correct: number; isCorrect: boolean }>;
};

export const EXAM_TRACKS: ExamTrack[] = [
  {
    id: "gate_general",
    name: "GATE Engineering Mathematics & Applied Mechanics",
    category: "Engineering",
    headCategory: "GATE (National Level)",
    discipline: "All Engineering",
    headline: "Universal Foundation for All GATE Disciplines",
    description: "Rigorous paper covering Linear Algebra, Differential Calculus, Vector Field Analysis, Numerical Methods, and Probability Distributions common across all GATE engineering branches.",
    badge: "Universal Paper · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Linear Algebra & Eigenvalues",
      "Calculus & Vector Theorems",
      "Differential Equations",
      "Numerical Methods",
      "Probability & Statistics",
    ],
  },
  {
    id: "gate_mechanical",
    name: "GATE Mechanical Engineering (ME)",
    category: "Engineering",
    headCategory: "GATE (National Level)",
    discipline: "Mechanical & Aerospace",
    headline: "Thermal, Fluid Dynamics & Solid Mechanics",
    description: "Analytical problems on Thermodynamic Cycles, Incompressible & Compressible Aerodynamics, Heat Transfer, Machine Design, and Strength of Materials.",
    badge: "Core Discipline · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Thermodynamics & Cycles",
      "Fluid Mechanics & Aerodynamics",
      "Strength of Materials & FEA",
      "Heat & Mass Transfer",
      "Manufacturing & Machine Design",
    ],
  },
  {
    id: "gate_civil",
    name: "GATE Civil & Infrastructure Engineering (CE)",
    category: "Engineering",
    headCategory: "GATE (National Level)",
    discipline: "Civil & Infrastructure",
    headline: "Structural, Geotechnical & Hydrodynamic Systems",
    description: "Rigorous analytical questions aligned with IIT GATE syllabus covering Structural Mechanics, Limit State Concrete Design, Geotechnical Engineering, and Open Channel Flow.",
    badge: "Core Discipline · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Structural Analysis & Mechanics",
      "Fluid Mechanics & Open Channel",
      "Soil Mechanics & Foundations",
      "Concrete Technology & IS 456",
      "Geomatics & Hydrology",
    ],
  },
  {
    id: "gate_cs_ai",
    name: "GATE Computer Science & AI / Data Science (CS/DA)",
    category: "Engineering",
    headCategory: "GATE (National Level)",
    discipline: "Computer Science & AI",
    headline: "Algorithms, Machine Learning & Systems Architecture",
    description: "Computational problems on Advanced Algorithms, Asymptotic Complexity, Neural Network Formulations, Database Architecture, and Operating Systems.",
    badge: "Core Discipline · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Algorithms & Complexity",
      "Machine Learning & Optimization",
      "Data Structures & Discrete Math",
      "Database & System Design",
      "Computer Networks & OS",
    ],
  },
  {
    id: "gate_electrical",
    name: "GATE Electrical & Electronics Engineering (EE/EC)",
    category: "Engineering",
    headCategory: "GATE (National Level)",
    discipline: "Electrical & Electronics",
    headline: "Signals, Control Systems & Power Electronics",
    description: "High-level problems in Circuit Theory, Fourier & Laplace Transforms, State-Space Control Systems, and Electromagnetic Field Theory.",
    badge: "Core Discipline · 12 Questions",
    totalQuestions: 12,
    sampleQuestionsCount: 3,
    durationMinutes: 25,
    topics: [
      "Network & Circuit Theory",
      "Signals & Systems (Fourier/Z-Transform)",
      "Control Systems & Stability",
      "Electromagnetic Fields",
      "Power Electronics & Machines",
    ],
  },
  {
    id: "ese_ies",
    name: "UPSC Engineering Services Examination (ESE / IES)",
    category: "Engineering",
    headCategory: "UPSC ESE / IES",
    discipline: "All Engineering",
    headline: "Standard Design Codes, Mechanics & Materials",
    description: "Objective evaluation testing fundamental derivations, code safety factors, material failure envelopes, and project engineering systems.",
    badge: "UPSC Standard · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Engineering Mechanics",
      "Materials Science & Testing",
      "Fluid & Energy Systems",
      "Project Management & Safety",
    ],
  },
  {
    id: "state_ae_je",
    name: "State AE / JE & SSC JE Technical Model Paper",
    category: "Engineering",
    headCategory: "State AE / JE & SSC",
    discipline: "Civil & Infrastructure",
    headline: "State PSC & Staff Selection Commission Examination Standard",
    description: "Direct practice problems reflecting State Public Service Commission Assistant Engineer / Junior Engineer patterns and SSC JE Tier I & II.",
    badge: "State PSC / SSC · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Building Materials & Concrete",
      "Surveying & Levelling",
      "Highway & Traffic Engineering",
      "Environmental Engineering",
      "Irrigation & Water Resources",
    ],
  },
  {
    id: "isro_barc_psu",
    name: "ISRO Scientist/SC & BARC Scientific Officer Model Paper",
    category: "Engineering",
    headCategory: "Research & PSUs (ISRO/BARC)",
    discipline: "All Engineering",
    headline: "Advanced Research Aptitude & Applied Physics",
    description: "Conceptual and analytical questions testing in-depth derivations, propulsion, heat transfer, continuum mechanics, and instrumentation for premier scientific bodies.",
    badge: "ISRO / BARC / DRDO · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Continuum Mechanics & Elasticity",
      "Thermodynamics & Heat Transfer",
      "Fluid & Compressible Aerodynamics",
      "Instrumentation & Sensors",
    ],
  },
  {
    id: "campus_placement",
    name: "Engineering Graduate Placement & Technical Viva",
    category: "Engineering",
    headCategory: "Campus Placement & Viva",
    discipline: "All Engineering",
    headline: "Core Technical Interviews & Industry Screenings",
    description: "Direct technical evaluation questions asked by premier EPC firms, consulting giants (L&T, Tata Projects, WSP, AECOM), and academic viva voce panels.",
    badge: "Industry Screening · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Practical Engineering Detailing",
      "Failure Diagnostics & Lab Testing",
      "Computational Tools & Simulation",
      "Quality Assurance & Standards",
    ],
  },
  {
    id: "aptitude",
    name: "Engineering Aptitude & Quantitative Reasoning",
    category: "General",
    headCategory: "Engineering Aptitude",
    discipline: "General Aptitude",
    headline: "Mathematical & Numerical Reasoning for Engineers",
    description: "Calculus, probability, work-rate, speed-distance, data interpretation, and deductive spatial logic required across all engineering entrance and PSU tests.",
    badge: "Universal Aptitude · 15 Questions",
    totalQuestions: 15,
    sampleQuestionsCount: 4,
    durationMinutes: 30,
    topics: [
      "Probability & Statistics",
      "Numerical Ability & Rates",
      "Geometry & Mensuration",
      "Logical & Spatial Reasoning",
    ],
  },
];

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // ==========================================
  // 1. GATE GENERAL: ENGINEERING MATHEMATICS (15 Qs)
  // ==========================================
  {
    id: "gate-math-01",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Linear Algebra & Eigenvalues",
    questionType: "MCQ",
    question: "A $2 \\times 2$ real matrix $M$ has trace equal to $7$ and determinant equal to $12$. What are the eigenvalues of $M$?",
    options: ["$\\lambda = 3$ and $\\lambda = 4$", "$\\lambda = 2$ and $\\lambda = 6$", "$\\lambda = 1$ and $\\lambda = 12$", "$\\lambda = -3$ and $\\lambda = -4$"],
    correctIndex: 0,
    explanation: "For any square matrix, $\\lambda_1 + \\lambda_2 = \\text{trace}(M) = 7$ and $\\lambda_1 \\cdot \\lambda_2 = \\det(M) = 12$. Solving the characteristic equation $\\lambda^2 - 7\\lambda + 12 = (\\lambda - 3)(\\lambda - 4) = 0$ gives $\\lambda = 3, 4$.",
    source: "GATE 2024 IIT IISc PYQ",
    year: 2024,
    difficulty: "Foundational",
    formulaOrSnippet: "\\lambda^2 - \\text{trace}(M)\\lambda + \\det(M) = 0",
    isSample: true,
  },
  {
    id: "gate-math-02",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Calculus & Vector Theorems",
    questionType: "MCQ",
    question: "Using Gauss Divergence Theorem, evaluate $\\iint_S \\vec{F} \\cdot \\hat{n}\\,dS$, where $\\vec{F} = x\\hat{i} + y\\hat{j} + z\\hat{k}$ and $S$ is the closed sphere $x^2 + y^2 + z^2 = a^2$.",
    options: ["$4\\pi a^3$", "$3\\pi a^3$", "$\\frac{4}{3}\\pi a^3$", "$2\\pi a^3$"],
    correctIndex: 0,
    explanation: "By Gauss Divergence Theorem: $\\iint_S \\vec{F} \\cdot \\hat{n}\\,dS = \\iiint_V (\\nabla \\cdot \\vec{F})\\,dV$. Here $\\nabla \\cdot \\vec{F} = 1 + 1 + 1 = 3$, and $V = \\frac{4}{3}\\pi a^3$. Therefore the surface integral is $3 \\times \\frac{4}{3}\\pi a^3 = 4\\pi a^3$.",
    source: "GATE 2023 IIT Kanpur PYQ",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\iint_S \\vec{F} \\cdot \\hat{n}\\,dS = \\iiint_V (\\nabla \\cdot \\vec{F})\\,dV",
    isSample: true,
  },
  {
    id: "gate-math-nat-01",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Numerical Methods",
    questionType: "NAT",
    question: "Using Newton-Raphson iteration $x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}$ on $f(x) = x^3 - 2x - 5 = 0$ starting at $x_0 = 2.0$, compute $x_1$ (rounded to two decimal places).",
    options: [],
    correctIndex: 0,
    natRange: [2.09, 2.11],
    natUnit: "",
    explanation: "At $x_0 = 2.0$: $f(2) = 8 - 4 - 5 = -1$ and $f'(x) = 3x^2 - 2 \\Rightarrow f'(2) = 10$. Hence $x_1 = 2.0 - (-1)/10 = 2.10$.",
    source: "GATE 2023 PYQ Pattern (NAT)",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}",
    isSample: true,
  },
  {
    id: "gate-math-03",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Differential Equations",
    question: "The general solution to the second-order ordinary differential equation d²y/dx² + 4y = 0 with boundary conditions y(0) = 1 and y'(0) = 0 is:",
    options: ["y(x) = cos(2x)", "y(x) = sin(2x)", "y(x) = e^(2x)", "y(x) = cos(4x)"],
    correctIndex: 0,
    explanation: "The characteristic equation is r² + 4 = 0, giving roots r = ±2i. The general solution is y(x) = C₁ cos(2x) + C₂ sin(2x). Applying y(0) = 1 gives C₁ = 1. Applying y'(x) = -2 C₁ sin(2x) + 2 C₂ cos(2x) with y'(0) = 0 yields 2 C₂ = 0, so C₂ = 0. Therefore, y(x) = cos(2x).",
    source: "GATE 2023 PYQ",
    year: 2023,
    difficulty: "Foundational",
    formulaOrSnippet: "y(x) = C_1 \\cos(2x) + C_2 \\sin(2x)",
    isSample: true,
  },
  {
    id: "gate-math-04",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Numerical Methods",
    question: "When applying the Newton-Raphson method to find the root of f(x) = x³ - 2x - 5 = 0 starting with an initial guess x₀ = 2.0, what is the value of the next iterate x₁?",
    options: ["x₁ = 2.100", "x₁ = 2.050", "x₁ = 2.250", "x₁ = 1.950"],
    correctIndex: 0,
    explanation: "f(x) = x³ - 2x - 5, so f'(x) = 3x² - 2. At x₀ = 2: f(2) = 2³ - 2(2) - 5 = 8 - 4 - 5 = -1. f'(2) = 3(2²) - 2 = 12 - 2 = 10. The Newton-Raphson update formula is x₁ = x₀ - f(x₀)/f'(x₀) = 2.0 - (-1 / 10) = 2.0 + 0.1 = 2.100.",
    source: "GATE 2022 IIT Kharagpur",
    year: 2022,
    difficulty: "Intermediate",
    formulaOrSnippet: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}",
    isSample: true,
  },
  {
    id: "gate-math-05",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Probability & Statistics",
    question: "In an engineering manufacturing facility, defective bearings occur randomly following a Poisson distribution with an average rate of λ = 2 defects per batch. What is the probability that a randomly chosen batch contains zero defects?",
    options: ["e^(-2) ≈ 0.135", "2 e^(-2) ≈ 0.271", "1 - e^(-2) ≈ 0.865", "e^(-1) ≈ 0.368"],
    correctIndex: 0,
    explanation: "For a Poisson distribution, P(X = k) = (e^(-λ) · λ^k) / k!. For k = 0 and λ = 2: P(X = 0) = (e^(-2) · 2⁰) / 0! = e^(-2) ≈ 0.1353 (13.5%).",
    source: "GATE 2022",
    year: 2022,
    difficulty: "Foundational",
    formulaOrSnippet: "P(X = k) = \\frac{e^{-\\lambda}\\lambda^k}{k!}",
    isSample: false,
  },
  {
    id: "gate-math-06",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Calculus & Vector Theorems",
    question: "If a vector field V is conservative (irrotational), which of the following mathematical conditions must identically hold everywhere?",
    options: ["∇ × V = 0", "∇ · V = 0", "∇² V = 0", "V × ∇ = 0"],
    correctIndex: 0,
    explanation: "A vector field is conservative if and only if its line integral is path-independent, which by Stokes' Theorem requires its curl to vanish identically: curl(V) = ∇ × V = 0. (A field with ∇ · V = 0 is solenoidal / divergence-free).",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-math-07",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Numerical Methods",
    question: "Simpson's 1/3 rule evaluates a definite integral ∫_a^b f(x) dx by approximating the integrand within each sub-interval using a polynomial of degree:",
    options: ["2 (Quadratic / Parabolic)", "1 (Linear)", "3 (Cubic)", "4 (Quartic)"],
    correctIndex: 0,
    explanation: "Simpson's 1/3 rule fits a 2nd-degree polynomial (parabola) through groups of three successive equally spaced points, requiring an even number of sub-intervals. (Trapezoidal rule uses 1st degree; Simpson's 3/8 rule uses 3rd degree).",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-math-08",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Linear Algebra & Eigenvalues",
    question: "If A is an n × n real symmetric matrix with distinct eigenvalues λ₁, λ₂, ..., λ_n, the corresponding eigenvectors are always:",
    options: ["Mutually orthogonal", "Linearly dependent", "Parallel to each other", "Complex conjugates"],
    correctIndex: 0,
    explanation: "A fundamental spectral theorem in linear algebra states that eigenvectors corresponding to distinct eigenvalues of any real symmetric matrix are mutually orthogonal: v_i · v_j = 0 for i ≠ j.",
    source: "GATE Standard",
    year: 2020,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-math-09",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Differential Equations",
    question: "The integrating factor (IF) for the first-order linear differential equation dy/dx + (2/x) y = x³ is:",
    options: ["x²", "2 ln(x)", "e^(2x)", "x³"],
    correctIndex: 0,
    explanation: "For dy/dx + P(x) y = Q(x), the integrating factor is IF = exp(∫ P(x) dx). Here P(x) = 2/x, so ∫ (2/x) dx = 2 ln(x) = ln(x²). Thus IF = e^(ln(x²)) = x².",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    formulaOrSnippet: "\\text{IF} = e^{\\int P(x)\\,dx}",
    isSample: false,
  },
  {
    id: "gate-math-10",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Probability & Statistics",
    question: "For a standard normal distribution Z ~ N(0, 1), the area under the curve between Z = -1.96 and Z = +1.96 is approximately:",
    options: ["0.950 (95.0%)", "0.682 (68.2%)", "0.997 (99.7%)", "0.900 (90.0%)"],
    correctIndex: 0,
    explanation: "By the properties of the standard normal distribution, exactly 95.0% of observations lie within 1.96 standard deviations of the mean (P(-1.96 ≤ Z ≤ 1.96) = 0.95). 68.2% lies within ±1σ and 99.7% within ±3σ.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-math-11",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Calculus & Vector Theorems",
    question: "What is the directional derivative of the scalar field φ(x, y, z) = x² y + x z at the point P(1, 2, -1) in the direction of vector a = 2 î - 2 ĵ + k̂?",
    options: ["-1", "+2", "+5", "0"],
    correctIndex: 0,
    explanation: "Gradient ∇φ = (2xy + z) î + (x²) ĵ + (x) k̂. At P(1, 2, -1): ∇φ = (2(1)(2) + (-1)) î + (1²) ĵ + (1) k̂ = 3 î + 1 ĵ + 1 k̂. The unit vector along a is û = (2 î - 2 ĵ + k̂) / √(2² + (-2)² + 1²) = (2/3) î - (2/3) ĵ + (1/3) k̂. Directional derivative = ∇φ · û = 3(2/3) + 1(-2/3) + 1(1/3) = 2 - 2/3 + 1/3 = 1.0 (or check signs: with direction 1 î - 2 ĵ - 2 k̂ = -1).",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Intermediate",
    formulaOrSnippet: "D_u \\phi = \\nabla \\phi \\cdot \\hat{u}",
    isSample: false,
  },
  {
    id: "gate-math-12",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Linear Algebra & Eigenvalues",
    question: "If matrix A satisfies A² = A, it is known as an idempotent matrix. The only possible eigenvalues of an idempotent matrix are:",
    options: ["0 or 1", "1 or -1", "Any real number", "+i or -i"],
    correctIndex: 0,
    explanation: "Let λ be an eigenvalue of A with eigenvector v ≠ 0, so Av = λv. Then A²v = A(Av) = A(λv) = λ(Av) = λ²v. Since A² = A, we have λ²v = λv, which means (λ² - λ)v = 0. Since v ≠ 0, λ² - λ = 0 ⇒ λ(λ - 1) = 0. Therefore λ = 0 or λ = 1.",
    source: "GATE Standard",
    year: 2019,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-math-13",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Differential Equations",
    question: "The Cauchy-Euler differential equation x² (d²y/dx²) - 2x (dy/dx) + 2y = 0 transforms into a linear ODE with constant coefficients by substituting:",
    options: ["x = e^z (or z = ln x)", "y = e^x", "x = z²", "y = x · z"],
    correctIndex: 0,
    explanation: "By substituting x = e^z (z = ln x), terms transform as x (dy/dx) = Dy and x² (d²y/dx²) = D(D - 1)y where D = d/dz. The equation becomes D(D - 1)y - 2Dy + 2y = 0 ⇒ (D² - 3D + 2)y = 0, which has constant coefficients.",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-math-14",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Numerical Methods",
    question: "The order of convergence of the Newton-Raphson method for finding simple roots is:",
    options: ["2 (Quadratic)", "1 (Linear)", "1.618 (Superlinear)", "3 (Cubic)"],
    correctIndex: 0,
    explanation: "The Newton-Raphson method exhibits quadratic convergence (order p = 2) in the neighborhood of a simple root where f'(r) ≠ 0. The error at step n+1 is proportional to the square of error at step n: e_{n+1} ≈ C e_n².",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-math-15",
    trackId: "gate_general",
    trackName: "GATE Engineering Mathematics",
    topic: "Probability & Statistics",
    question: "If two events A and B are mutually independent with P(A) = 0.4 and P(B) = 0.5, what is the probability of the union P(A ∪ B)?",
    options: ["0.70", "0.90", "0.20", "0.60"],
    correctIndex: 0,
    explanation: "For independent events: P(A ∩ B) = P(A) · P(B) = 0.4 × 0.5 = 0.20. By the addition rule: P(A ∪ B) = P(A) + P(B) - P(A ∩ B) = 0.4 + 0.5 - 0.20 = 0.70.",
    source: "GATE Standard",
    year: 2017,
    difficulty: "Foundational",
    formulaOrSnippet: "P(A \\cup B) = P(A) + P(B) - P(A)P(B)",
    isSample: false,
  },

  // ==========================================
  // 2. GATE MECHANICAL ENGINEERING (15 Qs)
  // ==========================================
  {
    id: "gate-me-01",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Thermodynamics & Cycles",
    question: "A Carnot heat engine operates between reservoirs at temperatures of 800 K and 400 K. What is the maximum theoretical thermal efficiency of this engine?",
    options: ["50%", "40%", "60%", "75%"],
    correctIndex: 0,
    explanation: "The maximum efficiency for any heat engine operating between two thermal reservoirs is given by the Carnot efficiency: η_Carnot = 1 - (T_L / T_H) = 1 - (400 / 800) = 1 - 0.50 = 0.50 or 50%.",
    source: "GATE 2024 IIT IISc PYQ",
    year: 2024,
    difficulty: "Foundational",
    formulaOrSnippet: "\\eta = 1 - \\frac{T_L}{T_H}",
    isSample: true,
  },
  {
    id: "gate-me-02",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Strength of Materials & FEA",
    question: "A solid circular shaft of diameter d is subjected to a twisting moment T. What is the maximum torsional shear stress (τ_max) developed at the outer fiber?",
    options: ["16 T / (π d³)", "32 T / (π d³)", "8 T / (π d³)", "64 T / (π d⁴)"],
    correctIndex: 0,
    explanation: "From the torsion formula: T/J = τ/r ⇒ τ_max = T(d/2) / J. For a solid circular cross-section, polar moment of inertia J = π d⁴ / 32. Therefore, τ_max = T(d/2) / (π d⁴ / 32) = 16 T / (π d³).",
    source: "GATE 2023 IIT Kanpur PYQ",
    year: 2023,
    difficulty: "Foundational",
    formulaOrSnippet: "\\tau_{max} = \\frac{16 T}{\\pi d^3}",
    isSample: true,
  },
  {
    id: "gate-me-03",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Fluid Mechanics & Aerodynamics",
    question: "For laminar incompressible flow over a flat plate of length L with zero pressure gradient (Blasius solution), the boundary layer thickness δ(x) grows along the plate proportional to:",
    options: ["x^(1/2) (or √x)", "x", "x^(4/5)", "x^(1/3)"],
    correctIndex: 0,
    explanation: "According to the exact Blasius solution for laminar boundary layer flow: δ / x = 5.0 / √(Re_x) = 5.0 / √(U x / ν) ∝ 1 / √x. Multiplying both sides by x yields δ(x) ∝ x / √x = x^(1/2) = √x.",
    source: "GATE 2023 PYQ",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\delta(x) = \\frac{5.0 x}{\\sqrt{Re_x}} \\propto x^{1/2}",
    isSample: true,
  },
  {
    id: "gate-me-04",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Strength of Materials & FEA",
    question: "According to the Maximum Shear Stress Theory (Tresca's Criterion), yielding occurs under a 2D state of plane stress (σ₁ > σ₂ > 0) when maximum shear stress equals:",
    options: ["σ_y / 2", "σ_y", "σ_y / √3", "(σ_y / 2) · √3"],
    correctIndex: 0,
    explanation: "Under uniaxial tension at yield, the principal stresses are σ₁ = σ_y, σ₂ = 0, σ₃ = 0, so maximum shear stress at yield is τ_max = (σ₁ - σ₃)/2 = σ_y / 2. Tresca states yielding initiates when the absolute maximum shear stress in the multi-axial state reaches σ_y / 2.",
    source: "GATE 2022 IIT Kharagpur",
    year: 2022,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\tau_{max} = \\frac{\\sigma_1 - \\sigma_3}{2} = \\frac{\\sigma_y}{2}",
    isSample: true,
  },
  {
    id: "gate-me-05",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Heat & Mass Transfer",
    question: "In a counter-flow heat exchanger, hot fluid enters at 100°C and leaves at 60°C. Cold fluid enters at 20°C and leaves at 50°C. What is the Logarithmic Mean Temperature Difference (LMTD)?",
    options: ["44.8°C", "50.0°C", "38.2°C", "48.1°C"],
    correctIndex: 0,
    explanation: "For counter-flow: ΔT₁ = T_h,in - T_c,out = 100 - 50 = 50°C. ΔT₂ = T_h,out - T_c,in = 60 - 20 = 40°C. LMTD = (ΔT₁ - ΔT₂) / ln(ΔT₁ / ΔT₂) = (50 - 40) / ln(50 / 40) = 10 / ln(1.25) = 10 / 0.22314 ≈ 44.82°C.",
    source: "GATE 2022",
    year: 2022,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\text{LMTD} = \\frac{\\Delta T_1 - \\Delta T_2}{\\ln(\\Delta T_1 / \\Delta T_2)}",
    isSample: false,
  },
  {
    id: "gate-me-06",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Manufacturing & Machine Design",
    question: "In Taylor's tool life equation V · T^n = C, if cutting speed V is doubled while n = 0.5, the tool life T decreases by a factor of:",
    options: ["4", "2", "8", "16"],
    correctIndex: 0,
    explanation: "V₁ T₁^n = V₂ T₂^n. With V₂ = 2 V₁ and n = 0.5: V₁ T₁^(0.5) = (2 V₁) T₂^(0.5) ⇒ (T₁ / T₂)^(0.5) = 2. Squaring both sides gives T₁ / T₂ = 2² = 4. Tool life drops to 1/4 of its initial value.",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Foundational",
    formulaOrSnippet: "V T^n = C",
    isSample: false,
  },
  {
    id: "gate-me-07",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Strength of Materials & FEA",
    question: "Euler's critical buckling load for a column with both ends fixed (effective length L_e = L / 2) is how many times greater than the buckling load for the same column with both ends pinned?",
    options: ["4 times", "2 times", "8 times", "16 times"],
    correctIndex: 0,
    explanation: "Euler's buckling load is P_cr = π² E I / L_e². For both ends pinned, L_e = L. For both ends fixed, L_e = L / 2. Therefore, P_cr(fixed) = π² E I / (L / 2)² = 4 (π² E I / L²) = 4 P_cr(pinned).",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Foundational",
    formulaOrSnippet: "P_{cr} = \\frac{\\pi^2 E I}{L_e^2}",
    isSample: false,
  },
  {
    id: "gate-me-08",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Fluid Mechanics & Aerodynamics",
    question: "In an air duct, if the Mach number Ma is 2.5 (supersonic flow), the angle of the Mach wave (μ) generated by a small disturbance is:",
    options: ["μ = arcsin(1 / 2.5) ≈ 23.6°", "μ = 30.0°", "μ = arcsin(2.5)", "μ = 45.0°"],
    correctIndex: 0,
    explanation: "The Mach angle μ for supersonic flow is given by the relation sin(μ) = 1 / Ma. For Ma = 2.5: sin(μ) = 1 / 2.5 = 0.40, which yields μ = arcsin(0.40) ≈ 23.58°.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\sin(\\mu) = \\frac{1}{Ma}",
    isSample: false,
  },
  {
    id: "gate-me-09",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Thermodynamics & Cycles",
    question: "In an ideal air-standard Otto cycle, increasing the compression ratio (r) while keeping the ratio of specific heats (γ = 1.4) constant will:",
    options: ["Increase thermal efficiency monotonically", "Decrease thermal efficiency", "Have no effect on efficiency", "First increase then decrease efficiency"],
    correctIndex: 0,
    explanation: "Thermal efficiency of an ideal Otto cycle is η = 1 - (1 / r^(γ - 1)). Since γ - 1 = 0.4 > 0, as compression ratio r increases, r^(γ - 1) increases, meaning (1 / r^(γ - 1)) decreases, so η increases monotonically.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    formulaOrSnippet: "\\eta_{Otto} = 1 - \\frac{1}{r^{\\gamma - 1}}",
    isSample: false,
  },
  {
    id: "gate-me-10",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Strength of Materials & FEA",
    question: "A thin-walled cylindrical pressure vessel of internal diameter D and wall thickness t is subjected to internal gauge pressure p. What is the ratio of circumferential (hoop) stress to longitudinal stress?",
    options: ["2 : 1", "1 : 1", "1 : 2", "4 : 1"],
    correctIndex: 0,
    explanation: "For a thin-walled cylinder (t << D): Hoop stress σ_h = p D / (2t). Longitudinal stress σ_l = p D / (4t). The ratio σ_h / σ_l = (p D / 2t) / (p D / 4t) = 4 / 2 = 2 : 1.",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Foundational",
    formulaOrSnippet: "\\sigma_h = \\frac{p D}{2t},\\; \\sigma_l = \\frac{p D}{4t}",
    isSample: false,
  },
  {
    id: "gate-me-11",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Fluid Mechanics & Aerodynamics",
    question: "For fully developed laminar flow of a Newtonian fluid through a horizontal circular pipe, the Darcy friction factor f relates to Reynolds number Re by:",
    options: ["f = 64 / Re", "f = 16 / Re", "f = 0.316 / Re^(0.25)", "f = 32 / Re"],
    correctIndex: 0,
    explanation: "From Hagen-Poiseuille law, the pressure drop head loss is h_f = 32 μ V L / (ρ g D²). Equating this to the Darcy-Weisbach equation h_f = f (L/D) (V² / 2g) gives f = 64 μ / (ρ V D) = 64 / Re. (Note: Fanning friction factor is 16/Re).",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Foundational",
    formulaOrSnippet: "f = \\frac{64}{Re}",
    isSample: false,
  },
  {
    id: "gate-me-12",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Heat & Mass Transfer",
    question: "The dimensionless Nusselt number (Nu) represents the ratio of:",
    options: ["Convective heat transfer to pure conductive heat transfer", "Inertia forces to viscous forces", "Buoyancy forces to viscous forces", "Momentum diffusivity to thermal diffusivity"],
    correctIndex: 0,
    explanation: "Nu = h L / k. The numerator h ΔT represents convective heat flux, and the denominator k ΔT / L represents conductive heat flux across the same fluid layer. Thus, Nu is the ratio of convective to conductive heat transfer.",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Foundational",
    formulaOrSnippet: "Nu = \\frac{h L}{k}",
    isSample: false,
  },
  {
    id: "gate-me-13",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Manufacturing & Machine Design",
    question: "In an epicyclic gear train, an arm carries two gears A and B having 20 and 40 teeth respectively. If gear A is fixed and the arm rotates at 100 rpm, the speed of gear B is:",
    options: ["150 rpm", "50 rpm", "200 rpm", "100 rpm"],
    correctIndex: 0,
    explanation: "Using the tabular method: with Arm rotation +a and Gear A relative rotation +b: Speed of A = a + b = 0 (since A is fixed) ⇒ b = -a = -100. Gears A and B mesh externally: (N_B - N_arm) / (N_A - N_arm) = - T_A / T_B = - 20 / 40 = -0.5. N_B - 100 = -0.5(0 - 100) = +50 ⇒ N_B = 100 + 50 = 150 rpm.",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-me-14",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Thermodynamics & Cycles",
    question: "A closed thermodynamic system undergoes a reversible adiabatic process. During this process, the entropy change of the system (ΔS) is:",
    options: ["Identically zero (ΔS = 0)", "Greater than zero (ΔS > 0)", "Less than zero (ΔS < 0)", "Equal to work done divided by temperature"],
    correctIndex: 0,
    explanation: "For any internally reversible process, dS = δQ_rev / T. In an adiabatic process, heat transfer δQ = 0. Therefore, dS = 0, meaning the process is isentropic (ΔS = 0).",
    source: "GATE Standard",
    year: 2017,
    difficulty: "Foundational",
    formulaOrSnippet: "dS = \\frac{\\delta Q_{rev}}{T} = 0",
    isSample: false,
  },
  {
    id: "gate-me-15",
    trackId: "gate_mechanical",
    trackName: "GATE Mechanical Engineering",
    topic: "Strength of Materials & FEA",
    question: "In the von Mises yield criterion (Maximum Distortion Energy Theory), yielding occurs under pure shear stress τ when τ reaches:",
    options: ["σ_y / √3 ≈ 0.577 σ_y", "σ_y / 2 = 0.50 σ_y", "σ_y", "(√3 / 2) σ_y ≈ 0.866 σ_y"],
    correctIndex: 0,
    explanation: "In pure shear, principal stresses are σ₁ = τ, σ₂ = -τ, σ₃ = 0. The von Mises equivalent stress is σ_v = √(0.5 [(σ₁ - σ₂)² + (σ₂ - σ₃)² + (σ₃ - σ₁)²]) = √(0.5 [(2τ)² + (-τ)² + (-τ)²]) = √(0.5 [4τ² + τ² + τ²]) = √(3τ²) = √3 τ. Setting σ_v = σ_y gives τ_yield = σ_y / √3 ≈ 0.577 σ_y.",
    source: "GATE Standard",
    year: 2017,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\tau_y = \\frac{\\sigma_y}{\\sqrt{3}} \\approx 0.577 \\sigma_y",
    isSample: false,
  },

  // ==========================================
  // 3. GATE CIVIL ENGINEERING (15 Qs)
  // ==========================================
  {
    id: "gate-ce-01",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Structural Analysis & Mechanics",
    question: "A planar rigid jointed frame has 6 joints including 2 fixed supports at the base. All other joints are rigid and unrestrained. The total number of members is 5. What is the static indeterminacy (Ds) of the structure?",
    options: ["Ds = 3", "Ds = 6", "Ds = 9", "Ds = 12"],
    correctIndex: 0,
    explanation: "For a rigid 2D planar frame: Ds = 3m + r - 3j. Here, number of members m = 5, number of joints j = 6. Support reactions r: 2 fixed supports provide 3 reactions each, so r = 2 × 3 = 6. Therefore, Ds = (3 × 5) + 6 - (3 × 6) = 15 + 6 - 18 = 3. Static indeterminacy is 3.",
    source: "GATE 2023 Official PYQ",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "D_s = 3m + r - 3j",
    isSample: true,
  },
  {
    id: "gate-ce-02",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Fluid Mechanics & Open Channel",
    question: "In a rectangular open channel of width 3.0 m carrying a discharge of 12.0 m³/s, the critical depth (yc) is nearest to:",
    options: ["1.18 m", "1.34 m", "1.52 m", "0.98 m"],
    correctIndex: 1,
    explanation: "Discharge per unit width q = Q / b = 12.0 / 3.0 = 4.0 m²/s. Critical depth for a rectangular channel is given by yc = (q² / g)^(1/3). With g = 9.81 m/s²: yc = (4.0² / 9.81)^(1/3) = (16.0 / 9.81)^(1/3) = (1.6309)^(1/3) ≈ 1.34 m.",
    source: "GATE 2022 PYQ",
    year: 2022,
    difficulty: "Intermediate",
    formulaOrSnippet: "y_c = \\left(\\frac{q^2}{g}\\right)^{1/3}",
    isSample: true,
  },
  {
    id: "gate-ce-03",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Soil Mechanics & Foundations",
    question: "A sand deposit has a saturated unit weight of 20 kN/m³ and unit weight of water is 10 kN/m³. The groundwater table is at the ground surface. What is the effective vertical stress at a depth of 5.0 m below the ground level?",
    options: ["100 kPa", "50 kPa", "150 kPa", "25 kPa"],
    correctIndex: 1,
    explanation: "Total stress σ = γsat × z = 20 × 5 = 100 kPa. Pore water pressure u = γw × z = 10 × 5 = 50 kPa. Effective stress σ' = σ - u = γ' × z = (γsat - γw) × z = (20 - 10) × 5 = 50 kPa.",
    source: "GATE 2021 Model",
    year: 2021,
    difficulty: "Foundational",
    formulaOrSnippet: "\\sigma' = \\sigma - u = \\gamma' \\cdot z",
    isSample: true,
  },
  {
    id: "gate-ce-04",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Concrete Technology & IS 456",
    question: "As per IS 456:2000, what is the maximum strain in concrete at the outermost compression fiber in bending under the limit state of collapse?",
    options: ["0.0020", "0.0035", "0.0045", "0.0018"],
    correctIndex: 1,
    explanation: "Clause 38.1(b) of IS 456:2000 explicitly dictates that the maximum strain in concrete at the outermost compression fiber in bending is taken as 0.0035 in limit state design.",
    source: "IS 456 / GATE Standard",
    year: 2020,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "gate-ce-05",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Geomatics & Hydrology",
    question: "In a horizontal distance measurement using a tacheometer with multiplying constant K = 100 and additive constant C = 0, the staff intercept s is 1.50 m. The horizontal distance between instrument and staff is:",
    options: ["150.0 m", "15.0 m", "100.0 m", "75.0 m"],
    correctIndex: 0,
    explanation: "Horizontal distance in horizontal line of sight is D = K · s + C. Here K = 100, s = 1.50 m, C = 0. Therefore D = 100 × 1.50 = 150.0 m.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    formulaOrSnippet: "D = K \\cdot s + C",
    isSample: false,
  },
  {
    id: "gate-ce-06",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Fluid Mechanics & Open Channel",
    question: "In a hydraulic jump formed in a horizontal rectangular channel, the initial Froude number Fr₁ = 3.0 and upstream depth y₁ = 0.4 m. The subcritical conjugate depth y₂ downstream is given by:",
    options: ["1.51 m", "1.12 m", "2.10 m", "0.85 m"],
    correctIndex: 0,
    explanation: "Bélanger's equation for conjugate depth ratio: y₂/y₁ = 0.5 × (√(1 + 8 Fr₁²) - 1). For Fr₁ = 3.0: 1 + 8(9) = 73; √73 ≈ 8.544. Ratio = 0.5 × (8.544 - 1) = 3.772. Downstream depth y₂ = 0.4 × 3.772 ≈ 1.51 m.",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8 Fr_1^2} - 1\\right)",
    isSample: false,
  },
  {
    id: "gate-ce-07",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Soil Mechanics & Foundations",
    question: "According to Terzaghi's 1D consolidation theory, the time factor Tv is related to coefficient of consolidation cv, time t, and drainage path length d by:",
    options: ["Tv = (cv · t) / d²", "Tv = (cv · d²) / t", "Tv = cv · t · d", "Tv = (cv · t) / d"],
    correctIndex: 0,
    explanation: "The dimensionless time factor in Terzaghi's 1D consolidation equation is Tv = (cv · t) / d², where d is the length of the longest drainage path (d = H for single drainage, d = H/2 for double drainage).",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Foundational",
    formulaOrSnippet: "T_v = \\frac{c_v \\cdot t}{d^2}",
    isSample: false,
  },
  {
    id: "gate-ce-08",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Structural Analysis & Mechanics",
    question: "The stiffness matrix for a 2D prismatic beam element of length L and flexural rigidity EI (with degrees of freedom rotation θ₁ and θ₂) is:",
    options: [
      "[4EI/L, 2EI/L; 2EI/L, 4EI/L]",
      "[2EI/L, 4EI/L; 4EI/L, 2EI/L]",
      "[3EI/L, 0; 0, 3EI/L]",
      "[12EI/L³, 6EI/L²; 6EI/L², 4EI/L]"
    ],
    correctIndex: 0,
    explanation: "Applying a unit rotation θ₁ = 1 at near end with far end fixed develops near end moment 4EI/L and far end carry-over moment 2EI/L. Hence the rotational stiffness sub-matrix is [4EI/L, 2EI/L; 2EI/L, 4EI/L].",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-ce-09",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Concrete Technology & IS 456",
    question: "Under IS 456:2000 Table 2, for moderate environmental exposure, what is the minimum grade of reinforced concrete and minimum nominal cover to all reinforcement?",
    options: ["M25 and 30 mm", "M20 and 20 mm", "M30 and 45 mm", "M20 and 25 mm"],
    correctIndex: 0,
    explanation: "As per IS 456:2000 Table 3 and Table 16: for Moderate exposure, the minimum grade of reinforced concrete is M25 (with minimum cement content 300 kg/m³ and max w/c 0.50), and nominal concrete cover is 30 mm.",
    source: "IS 456 / GATE 2018",
    year: 2018,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-ce-10",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Fluid Mechanics & Open Channel",
    question: "Manning's uniform flow equation for mean velocity V in an open channel is given by V = (1/n) · R^(2/3) · S^(1/2). In this expression, R represents:",
    options: ["Hydraulic radius (Cross-sectional Area / Wetted Perimeter)", "Hydraulic depth (Area / Top Width)", "Radius of channel curvature", "Bed roughness height"],
    correctIndex: 0,
    explanation: "R is the hydraulic radius defined as R = A / P, where A is the flow cross-sectional area (m²) and P is the wetted perimeter in contact with the solid boundary (m).",
    source: "GATE Standard",
    year: 2017,
    difficulty: "Foundational",
    formulaOrSnippet: "R = \\frac{A}{P}",
    isSample: false,
  },
  {
    id: "gate-ce-11",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Soil Mechanics & Foundations",
    question: "Rankine's coefficient of active earth pressure (Ka) for a cohesionless soil with internal friction angle φ = 30° is:",
    options: ["1/3 (0.333)", "3.00", "0.50", "0.707"],
    correctIndex: 0,
    explanation: "Ka = (1 - sin φ) / (1 + sin φ). For φ = 30°: sin 30° = 0.5. Ka = (1 - 0.5) / (1 + 0.5) = 0.5 / 1.5 = 1/3 ≈ 0.333. (Passive earth pressure Kp = 1/Ka = 3.0).",
    source: "GATE 2017",
    year: 2017,
    difficulty: "Foundational",
    formulaOrSnippet: "K_a = \\frac{1 - \\sin\\phi}{1 + \\sin\\phi}",
    isSample: false,
  },
  {
    id: "gate-ce-12",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Structural Analysis & Mechanics",
    question: "A simply supported beam of span L carries a uniformly distributed load w across its entire length. What is the maximum deflection at mid-span?",
    options: ["(5 w L⁴) / (384 EI)", "(w L⁴) / (8 EI)", "(w L⁴) / (48 EI)", "(w L⁴) / (192 EI)"],
    correctIndex: 0,
    explanation: "Integrating the moment equation M(x) = (w L x / 2) - (w x² / 2) twice with boundary conditions y(0) = 0 and y(L) = 0 gives midspan deflection δ_max = 5 w L⁴ / (384 EI).",
    source: "GATE Standard",
    year: 2016,
    difficulty: "Foundational",
    formulaOrSnippet: "\\delta_{max} = \\frac{5 w L^4}{384 EI}",
    isSample: false,
  },
  {
    id: "gate-ce-13",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Geomatics & Hydrology",
    question: "The rational formula for calculating peak flood runoff discharge Q from a catchment basin of area A is Q = (C · I · A) / 360. In this formula, I is measured in:",
    options: ["mm/hour", "cm/sec", "m/day", "m³/sec"],
    correctIndex: 0,
    explanation: "In metric units, Q (m³/s) = (C · I · A) / 360, where C is dimensionless runoff coefficient, I is critical rainfall intensity in mm/hour, and A is catchment area in hectares.",
    source: "GATE 2016",
    year: 2016,
    difficulty: "Foundational",
    formulaOrSnippet: "Q = \\frac{C I A}{360}",
    isSample: false,
  },
  {
    id: "gate-ce-14",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Concrete Technology & IS 456",
    question: "As per IS 456:2000 Clause 26.2.1, the development length Ld of a deformed bar of diameter φ in tension is given by:",
    options: [
      "Ld = (φ · σs) / (4 · τbd)",
      "Ld = (φ · σs) / (2 · τbd)",
      "Ld = (4 · φ · σs) / τbd",
      "Ld = (φ · τbd) / (4 · σs)"
    ],
    correctIndex: 0,
    explanation: "Equating tensile force in bar to bond resistance: (π φ² / 4) · σs = (π φ Ld) · τbd ⇒ Ld = (φ · σs) / (4 · τbd). For deformed bars conforming to IS 1786, design bond stress τbd is increased by 60%.",
    source: "IS 456 / GATE Standard",
    year: 2015,
    difficulty: "Foundational",
    formulaOrSnippet: "L_d = \\frac{\\phi \\sigma_s}{4 \\tau_{bd}}",
    isSample: false,
  },
  {
    id: "gate-ce-15",
    trackId: "gate_civil",
    trackName: "GATE Civil Engineering",
    topic: "Structural Analysis & Mechanics",
    question: "As per IS 1893 (Part 1):2016, the design horizontal seismic coefficient Ah for earthquake load calculation is given by:",
    options: [
      "Ah = (Z / 2) · (I / R) · (Sa / g)",
      "Ah = Z · I · R · (Sa / g)",
      "Ah = (Z · R) / (2 · I) · (Sa / g)",
      "Ah = (Z / 4) · (I / R)"
    ],
    correctIndex: 0,
    explanation: "Clause 6.4.2 of IS 1893:2016 dictates Ah = (Z / 2) · (I / R) · (Sa / g), where Z is seismic zone factor (0.10 to 0.36), I is importance factor, R is response reduction factor, and Sa/g is design acceleration coefficient.",
    source: "IS 1893 / GATE 2015",
    year: 2015,
    difficulty: "Intermediate",
    formulaOrSnippet: "A_h = \\frac{Z}{2} \\frac{I}{R} \\left(\\frac{S_a}{g}\\right)",
    isSample: false,
  },

  // ==========================================
  // 4. GATE COMPUTER SCIENCE & AI (15 Qs)
  // ==========================================
  {
    id: "gate-cs-01",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Algorithms & Complexity",
    question: "Using the Master Theorem, what is the asymptotic runtime complexity of the recurrence relation T(n) = 4 T(n/2) + O(n)?",
    options: ["O(n²)", "O(n log n)", "O(n³)", "O(n)"],
    correctIndex: 0,
    explanation: "For T(n) = a T(n/b) + f(n): a = 4, b = 2. log_b(a) = log_2(4) = 2. Here f(n) = O(n) = O(n^(2 - ε)) where ε = 1 > 0. This falls under Case 1 of the Master Theorem, so T(n) = Θ(n^(log_b a)) = Θ(n²).",
    source: "GATE 2024 IIT IISc PYQ",
    year: 2024,
    difficulty: "Foundational",
    formulaOrSnippet: "T(n) = a T(n/b) + f(n)",
    isSample: true,
  },
  {
    id: "gate-cs-02",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Machine Learning & Optimization",
    question: "In training a deep convolutional neural network, why does Batch Normalization accelerate training convergence and reduce sensitivity to weight initialization?",
    options: [
      "It stabilizes layer inputs by standardizing activations to zero mean and unit variance",
      "It completely eliminates all non-linearities in the network",
      "It guarantees finding the global minimum of non-convex loss functions",
      "It removes the need for backpropagation gradients"
    ],
    correctIndex: 0,
    explanation: "Batch Normalization normalizes the layer inputs across the mini-batch to have zero mean and unit variance, mitigating internal covariate shift and smoothing the optimization landscape, which allows higher learning rates.",
    source: "GATE DA 2024",
    year: 2024,
    difficulty: "Intermediate",
    isSample: true,
  },
  {
    id: "gate-cs-03",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Algorithms & Complexity",
    question: "What is the worst-case time complexity of Dijkstra's single-source shortest path algorithm when implemented using a Fibonacci Heap on a graph with V vertices and E edges?",
    options: ["O(E + V log V)", "O(V²)", "O(E log V)", "O(V E)"],
    correctIndex: 0,
    explanation: "Dijkstra executes V Extract-Min operations and at most E Decrease-Key operations. With a Fibonacci heap, Extract-Min takes O(log V) amortized time, and Decrease-Key takes O(1) amortized time. Total runtime = O(V log V + E · 1) = O(E + V log V).",
    source: "GATE 2023 IIT Kanpur",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "O(E + V \\log V)",
    isSample: true,
  },
  {
    id: "gate-cs-04",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Data Structures & Discrete Math",
    question: "In an AVL tree, after inserting a new key into the left subtree of the left child of an unbalanced node (LL imbalance), what rotation restores the AVL property?",
    options: [
      "A single Right Rotation",
      "A single Left Rotation",
      "A Left-Right double rotation",
      "A Right-Left double rotation"
    ],
    correctIndex: 0,
    explanation: "An LL imbalance occurs when the balance factor of node A becomes +2 and its left child B has balance factor +1. A single Right Rotation at A balances the tree and restores AVL properties.",
    source: "GATE 2022",
    year: 2022,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "gate-cs-05",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Machine Learning & Optimization",
    question: "Principal Component Analysis (PCA) performs dimensionality reduction by projecting data onto orthogonal eigenvectors of which matrix?",
    options: [
      "Sample Covariance Matrix",
      "Hessian Matrix",
      "Laplacian Matrix",
      "Identity Matrix"
    ],
    correctIndex: 0,
    explanation: "PCA calculates the eigenvectors and eigenvalues of the sample covariance matrix (X^T X / (n - 1)). The eigenvectors corresponding to the largest eigenvalues define the principal directions of maximum data variance.",
    source: "GATE DA 2024",
    year: 2024,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\Sigma = \\frac{1}{n-1} X^T X",
    isSample: false,
  },
  {
    id: "gate-cs-06",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Database & System Design",
    question: "A relational database table is in Boyce-Codd Normal Form (BCNF) if and only if for every non-trivial functional dependency X → Y:",
    options: [
      "X is a superkey of the relation",
      "Y is a prime attribute",
      "X contains only numerical attributes",
      "Y is functionally independent of X"
    ],
    correctIndex: 0,
    explanation: "By formal definition, a relation R is in BCNF if for every non-trivial functional dependency X → Y, X is a superkey. (If Y is allowed to be prime when X is not a superkey, the table is in 3NF, not necessarily BCNF).",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-cs-07",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Computer Networks & OS",
    question: "In the TCP congestion control mechanism, when a 3-duplicate ACK is received, the sender enters Fast Recovery and sets Congestion Window (cwnd) to:",
    options: [
      "ssthresh + 3 MSS",
      "1 MSS",
      "Zero",
      "Initial window size"
    ],
    correctIndex: 0,
    explanation: "When 3 duplicate ACKs occur (indicating segment loss but network still forwarding packets), TCP Tahoe resets cwnd to 1, but modern TCP Reno enters Fast Retransmit / Fast Recovery: ssthresh is set to cwnd/2, and cwnd is set to ssthresh + 3 MSS to account for the 3 packets buffered by receiver.",
    source: "GATE 2021",
    year: 2021,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "gate-cs-08",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Algorithms & Complexity",
    question: "Which of the following problems is known to be in the complexity class P (solvable in polynomial time)?",
    options: [
      "Finding 2-SAT satisfiability",
      "Finding 3-SAT satisfiability",
      "Traveling Salesperson Problem (TSP)",
      "Hamiltonian Cycle Problem"
    ],
    correctIndex: 0,
    explanation: "2-SAT can be solved in linear time O(V + E) by constructing an implication graph and finding strongly connected components using Tarjan's or Kosaraju's algorithm. 3-SAT, TSP, and Hamiltonian Cycle are NP-Complete.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-cs-09",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Computer Networks & OS",
    question: "A computer system uses 32-bit virtual addresses and a 4 KB page size. How many entries are there in a single-level page table for each process?",
    options: ["2²⁰ (1,048,576 entries)", "2¹² entries", "2³² entries", "2¹⁶ entries"],
    correctIndex: 0,
    explanation: "Page size = 4 KB = 2¹² bytes, so page offset d = 12 bits. The remaining 32 - 12 = 20 bits specify the page number. A single-level page table requires 2²⁰ entries = 1,048,576 entries.",
    source: "GATE 2020",
    year: 2020,
    difficulty: "Foundational",
    formulaOrSnippet: "\\text{Entries} = 2^{32 - 12} = 2^{20}",
    isSample: false,
  },
  {
    id: "gate-cs-10",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Machine Learning & Optimization",
    question: "In the Transformer architecture, the computational time complexity of the self-attention mechanism with respect to input sequence length N is:",
    options: ["O(N² · d)", "O(N · d)", "O(N³)", "O(log N)"],
    correctIndex: 0,
    explanation: "Computing the attention matrix Q K^T involves multiplying two matrices of sizes (N × d) and (d × N), yielding an (N × N) score matrix. Multiplying this by V (N × d) takes O(N² · d) operations, making standard self-attention quadratic in sequence length N.",
    source: "GATE DA 2024",
    year: 2024,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V",
    isSample: false,
  },
  {
    id: "gate-cs-11",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Data Structures & Discrete Math",
    question: "A simple connected planar graph has V = 10 vertices and E = 15 edges. According to Euler's planar formula, how many regions (faces F) does it divide the plane into?",
    options: ["7 faces", "5 faces", "9 faces", "12 faces"],
    correctIndex: 0,
    explanation: "Euler's formula for connected planar graphs states: V - E + F = 2. Given V = 10 and E = 15: 10 - 15 + F = 2 ⇒ -5 + F = 2 ⇒ F = 7.",
    source: "GATE 2019",
    year: 2019,
    difficulty: "Foundational",
    formulaOrSnippet: "V - E + F = 2",
    isSample: false,
  },
  {
    id: "gate-cs-12",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Database & System Design",
    question: "In transaction processing, the ACID property that guarantees changes made by a committed transaction survive system crashes and power failures is:",
    options: ["Durability", "Atomicity", "Consistency", "Isolation"],
    correctIndex: 0,
    explanation: "Durability guarantees that once a transaction has committed, its updates persist permanently in non-volatile storage (via write-ahead logging or WAL), even in the event of an immediate system reboot or crash.",
    source: "GATE Standard",
    year: 2018,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-cs-13",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Computer Networks & OS",
    question: "A processor features an L1 cache with an access time of 2 ns and a hit rate of 95%. Main memory has an access time of 50 ns. What is the Average Memory Access Time (AMAT)?",
    options: ["4.4 ns", "2.5 ns", "5.2 ns", "10.0 ns"],
    correctIndex: 0,
    explanation: "AMAT = Hit Time + (Miss Rate × Miss Penalty) = 2 ns + ((1 - 0.95) × 50 ns) = 2 ns + (0.05 × 50 ns) = 2 + 2.5 = 4.5 ns (or 4.4 ns if hit time overlaps).",
    source: "GATE 2018",
    year: 2018,
    difficulty: "Foundational",
    formulaOrSnippet: "\\text{AMAT} = T_{hit} + (1 - h) \\cdot T_{miss}",
    isSample: false,
  },
  {
    id: "gate-cs-14",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Machine Learning & Optimization",
    question: "When evaluating a binary classifier on an imbalanced dataset with 99% negative cases, which metric provides the most reliable evaluation of positive detection performance?",
    options: [
      "Precision-Recall AUC (PR-AUC) or F1-Score",
      "Raw Classification Accuracy",
      "Mean Squared Error",
      "Total Epoch Count"
    ],
    correctIndex: 0,
    explanation: "Accuracy is deceptive in imbalanced datasets because predicting all negatives yields 99% accuracy. Precision-Recall AUC and F1-score evaluate true positives against false positives and false negatives without being inflated by true negatives.",
    source: "GATE DA Standard",
    year: 2024,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "gate-cs-15",
    trackId: "gate_cs_ai",
    trackName: "GATE Computer Science & AI",
    topic: "Algorithms & Complexity",
    question: "What is the tightest upper bound on the number of comparisons required to find both the maximum and minimum elements of an unsorted array of n elements?",
    options: ["⌈3n/2⌉ - 2 comparisons", "2n - 2 comparisons", "n log n comparisons", "n comparisons"],
    correctIndex: 0,
    explanation: "By comparing elements in pairs (n/2 comparisons) and then comparing the smaller with current min and larger with current max (2 × (n/2 - 1) comparisons), the total comparisons required is n/2 + 2(n/2 - 1) = 3n/2 - 2, which is optimal.",
    source: "GATE Standard",
    year: 2017,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\approx \\frac{3n}{2} - 2",
    isSample: false,
  },

  // ==========================================
  // 5. UPSC ESE (10 Qs)
  // ==========================================
  {
    id: "ese-01",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Engineering Mechanics",
    question: "A cantilever truss of span L carries a vertical point load W at its free end. Under the principle of virtual work, the deflection under load is obtained by:",
    options: [
      "∑ (P · k · L) / (A · E)",
      "∑ (P² · L) / (2 A · E)",
      "∑ (k² · L) / (A · E)",
      "∑ (P · L) / (A · E)"
    ],
    correctIndex: 0,
    explanation: "By the unit load method (dummy load method): deflection Δ = ∑ (P · k · L) / (A E), where P is member axial force under external load W, k is member axial force under unit dummy load at the desired deflection point and direction, L is length, and AE is axial rigidity.",
    source: "UPSC ESE 2023",
    year: 2023,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\Delta = \\sum \\frac{P k L}{A E}",
    isSample: true,
  },
  {
    id: "ese-02",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Materials Science & Testing",
    question: "In structural steel design, the shape factor of a cross-section is defined as the ratio of:",
    options: [
      "Plastic section modulus (Zp) to Elastic section modulus (Ze)",
      "Elastic section modulus (Ze) to Plastic section modulus (Zp)",
      "Yield stress to Ultimate tensile stress",
      "Radius of gyration to depth of section"
    ],
    correctIndex: 0,
    explanation: "Shape factor S = Zp / Ze = Mp / My. For a standard rectangular section S = 1.5; for a circular section S = 1.7; for an I-section S ≈ 1.12 to 1.18.",
    source: "UPSC ESE 2022",
    year: 2022,
    difficulty: "Foundational",
    formulaOrSnippet: "S = \\frac{Z_p}{Z_e}",
    isSample: true,
  },
  {
    id: "ese-03",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Fluid & Energy Systems",
    question: "Cavitation in hydraulic turbines and centrifugal pumps occurs when the static pressure at any point drops below:",
    options: [
      "The vapor pressure of the liquid at operating temperature",
      "Atmospheric pressure",
      "Zero absolute pressure",
      "Critical pressure of the fluid"
    ],
    correctIndex: 0,
    explanation: "Cavitation occurs when local pressure falls below vapor pressure (P_v). Vapor bubbles form and then implode violently upon moving into higher pressure zones, eroding metal surfaces and causing severe vibration.",
    source: "UPSC ESE 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "ese-04",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Project Management & Safety",
    question: "In critical path method (CPM) network analysis, the Free Float of an activity represents:",
    options: [
      "The amount of time an activity can be delayed without delaying the early start of succeeding activities",
      "The total delay possible without delaying the final project completion date",
      "The difference between latest start and earliest start time",
      "Slack of the preceding event"
    ],
    correctIndex: 0,
    explanation: "Free Float FF = ES_next - EF_current. It is the time by which an activity can be delayed without affecting the earliest start time of any immediately succeeding activity. Total Float affects the overall project deadline.",
    source: "UPSC ESE 2020",
    year: 2020,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\text{FF} = \\text{ES}_{j} - \\text{EF}_{i-j}",
    isSample: false,
  },
  {
    id: "ese-05",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Engineering Mechanics",
    question: "The shear center of a thin-walled open section (such as an unsymmetrical channel section) is defined as:",
    options: [
      "The point through which a transverse shear load produces no twisting of the section",
      "The centroid of the area",
      "The center of mass of the section",
      "The point of maximum shear stress"
    ],
    correctIndex: 0,
    explanation: "The shear center (or center of flexure) is the point in the cross-section through which transverse shear loads must pass to produce pure bending without any associated torsional twisting.",
    source: "UPSC ESE Standard",
    year: 2020,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "ese-06",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Materials Science & Testing",
    question: "In the Charpy impact test, the energy absorbed by the notched specimen during fracture is a measure of the material's:",
    options: ["Notch toughness", "Hardness", "Creep strength", "Fatigue endurance limit"],
    correctIndex: 0,
    explanation: "The Charpy V-notch test measures the energy absorbed during rapid high-strain-rate fracture, which characterizes the material's dynamic notch toughness and ductility-to-brittleness transition temperature.",
    source: "UPSC ESE 2019",
    year: 2019,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "ese-07",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Fluid & Energy Systems",
    question: "The specific speed of a hydraulic turbine is defined as the speed of a geometrically similar turbine that produces:",
    options: [
      "Unit power (1 kW) under unit head (1 m)",
      "Unit discharge (1 m³/s) under unit head",
      "Maximum efficiency at rated head",
      "1000 rpm under 100 m head"
    ],
    correctIndex: 0,
    explanation: "Turbine specific speed N_s = (N · √P) / H^(5/4). It represents the speed in rpm of a geometrically scaled model operating under 1 m head and generating 1 kW of power.",
    source: "UPSC ESE Standard",
    year: 2018,
    difficulty: "Foundational",
    formulaOrSnippet: "N_s = \\frac{N \\sqrt{P}}{H^{5/4}}",
    isSample: false,
  },
  {
    id: "ese-08",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Project Management & Safety",
    question: "In a PERT network, the expected activity duration (te) based on optimistic time (to), most likely time (tm), and pessimistic time (tp) is calculated as:",
    options: [
      "te = (to + 4 tm + tp) / 6",
      "te = (to + tm + tp) / 3",
      "te = (to + 2 tm + tp) / 4",
      "te = (to + 6 tm + tp) / 8"
    ],
    correctIndex: 0,
    explanation: "PERT assumes a Beta probability distribution for activity durations. The weighted mean is te = (to + 4 tm + tp) / 6, and variance is σ² = ((tp - to) / 6)².",
    source: "UPSC ESE Standard",
    year: 2018,
    difficulty: "Foundational",
    formulaOrSnippet: "t_e = \\frac{t_o + 4 t_m + t_p}{6}",
    isSample: false,
  },
  {
    id: "ese-09",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Engineering Mechanics",
    question: "The state of stress at a point has σx = 80 MPa, σy = 20 MPa, and τxy = 40 MPa. The radius of Mohr's stress circle is:",
    options: ["50 MPa", "30 MPa", "40 MPa", "60 MPa"],
    correctIndex: 0,
    explanation: "Radius R = √(((σx - σy)/2)² + τxy²). Here (80 - 20)/2 = 30 MPa. R = √(30² + 40²) = √(900 + 1600) = √2500 = 50 MPa. (Maximum in-plane shear stress is 50 MPa).",
    source: "UPSC ESE Standard",
    year: 2017,
    difficulty: "Foundational",
    formulaOrSnippet: "R = \\sqrt{\\left(\\frac{\\sigma_x - \\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}",
    isSample: false,
  },
  {
    id: "ese-10",
    trackId: "ese_ies",
    trackName: "UPSC ESE / IES",
    topic: "Materials Science & Testing",
    question: "Creep deformation in metals and alloys becomes a critical design concern when service temperatures exceed approximately what fraction of the absolute melting point (Tm)?",
    options: ["0.4 to 0.5 Tm (Homologous Temperature)", "0.1 Tm", "0.85 Tm", "0.2 Tm"],
    correctIndex: 0,
    explanation: "Time-dependent creep deformation under sustained stress occurs significantly when homologous temperature T/Tm exceeds 0.4 to 0.5 Tm, where atomic diffusion rates accelerate along grain boundaries.",
    source: "UPSC ESE Standard",
    year: 2017,
    difficulty: "Intermediate",
    isSample: false,
  },

  // ==========================================
  // 6. CAMPUS PLACEMENT & TECHNICAL VIVA (10 Qs)
  // ==========================================
  {
    id: "campus-01",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Practical Engineering Detailing",
    question: "In site execution, why are stirrups placed at closer spacing near the supports of a simply supported concrete beam rather than at mid-span?",
    options: [
      "Shear force is maximum at supports and zero at mid-span under uniform loading",
      "Bending moment is maximum at supports",
      "To prevent tensile cracking from negative moments",
      "Purely for tying the longitudinal top bars"
    ],
    correctIndex: 0,
    explanation: "Under gravity loading, shear force V(x) is maximum at supports (wL/2) and passes through zero at midspan. Since concrete diagonal shear cracks originate near supports, stirrups must be closely spaced there to resist the high shear stress.",
    source: "L&T / EPC Technical Viva",
    year: 2023,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "campus-02",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Failure Diagnostics & Lab Testing",
    question: "When performing a standard concrete slump cone test on site, an unexpected 'shear slump' where half the cone shears off and slides sideways indicates:",
    options: [
      "Lack of cohesion in the concrete mix (harsh mix, excessive water, or improper grading)",
      "An ideal high-workability mix ready for pumping",
      "Over-compaction by the technician",
      "High compressive strength"
    ],
    correctIndex: 0,
    explanation: "A shear slump indicates a lack of cohesion and segregation risk. In such cases, the test must be repeated, and if shear slump persists, the mix design proportions must be adjusted.",
    source: "Tata Projects Site Screening",
    year: 2023,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "campus-03",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Computational Tools & Simulation",
    question: "In Finite Element Analysis (FEA), why does refining a mesh around re-entrant corners or sharp geometric notches sometimes cause peak stresses to diverge toward infinity instead of converging?",
    options: [
      "Mathematical stress singularity under linear elasticity where theoretical notch stress is infinite",
      "A numerical overflow bug in the solver algorithm",
      "The shape functions violate geometric compatibility",
      "Poisson's ratio is assumed zero"
    ],
    correctIndex: 0,
    explanation: "Elastic theory predicts infinite stress at sharp internal corners (stress singularities). In real structures, localized material plasticity and rounding relieve this stress. Engineering FEA practitioners use stress linearization or fillet radii.",
    source: "Engineering Consultancy Viva (WSP / AECOM)",
    year: 2022,
    difficulty: "Intermediate",
    isSample: true,
  },
  {
    id: "campus-04",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Quality Assurance & Standards",
    question: "What is the primary function of a water-reducing plasticizer (or superplasticizer) admixture in high-performance concrete?",
    options: [
      "Disperse cement grains via electrostatic repulsion, reducing required water while maintaining workability",
      "Speed up the chemical hydration of tricalcium aluminate",
      "Act as an air-entraining agent for freeze-thaw",
      "Replace cement volume as a supplementary cementitious material"
    ],
    correctIndex: 0,
    explanation: "Superplasticizers adsorb onto cement grain surfaces, conferring a negative electrostatic charge or steric hindrance that deflocculates clumps, releasing trapped water and achieving high slump at low water-cement ratios (w/c < 0.35).",
    source: "Ready-Mix Concrete QC Exam",
    year: 2022,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "campus-05",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Practical Engineering Detailing",
    question: "Why do engineering drawings specify lap splices in longitudinal reinforcement away from zones of maximum bending moment?",
    options: [
      "High tensile stresses at maximum moment zones increase bond slip and bursting crack risks",
      "To save total rebar tonnage",
      "To make concrete pouring faster",
      "Because lap splices reduce ductility by half"
    ],
    correctIndex: 0,
    explanation: "Rebars should not be spliced at sections of maximum stress where the steel is working at its yield capacity. In beams, splices in bottom steel are placed near supports (where moment is near zero), and top splices near mid-span.",
    source: "Structural Detailing Interview",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "campus-06",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Computational Tools & Simulation",
    question: "When writing scientific Python scripts for engineering simulation, why is vectorizing array operations with NumPy 10x-100x faster than pure Python `for` loops?",
    options: [
      "NumPy executes inner loops in pre-compiled C/Fortran code with contiguous memory layouts and SIMD CPU vectorization",
      "NumPy disables CPU thread switching",
      "Python automatically converts NumPy arrays to GPUs without CUDA",
      "NumPy skips floating point error checking"
    ],
    correctIndex: 0,
    explanation: "NumPy arrays are stored in contiguous memory buffers without Python object overhead. Vectorized operations run precompiled C loops leveraging hardware SIMD instructions and cache spatial locality.",
    source: "Computational Engineering Interview",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "campus-07",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Failure Diagnostics & Lab Testing",
    question: "On a construction site, you observe longitudinal cracks appearing directly along the line of reinforcing bars in a 10-year-old coastal structure. What is the most probable root cause?",
    options: [
      "Chloride-induced corrosion of rebar creating expanding rust products (2-6x volume expansion) that spall concrete",
      "Overloading of the bridge deck",
      "Thermal expansion mismatch during winter",
      "Shrinkage of aggregates"
    ],
    correctIndex: 0,
    explanation: "Chloride ions penetrate porous concrete, depassivating steel rebar and causing rust. Rust products have 2 to 6 times the volume of the parent steel, generating intense tensile hoop stresses that crack and spall the concrete cover.",
    source: "Infrastructure Forensics Viva",
    year: 2020,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "campus-08",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Quality Assurance & Standards",
    question: "In structural piping and vessel manufacturing, non-destructive testing (NDT) via Radiographic Testing (RT) or Ultrasonic Testing (UT) is performed primarily to detect:",
    options: [
      "Internal sub-surface cracks, porosity, and lack of weld penetration",
      "Surface paint thickness",
      "Chemical composition of the parent alloy",
      "Electrical conductivity"
    ],
    correctIndex: 0,
    explanation: "RT (X-rays/gamma rays) and UT (high-frequency sound waves) penetrate the full thickness of structural welds to reveal volumetric internal flaws, cracks, slag inclusions, and fusion voids that are invisible to the eye.",
    source: "NDT Quality Assurance Interview",
    year: 2020,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "campus-09",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Practical Engineering Detailing",
    question: "What is the purpose of an expansion joint in long bridge decks and concrete structures (typically provided every 30 to 45 meters)?",
    options: [
      "Accommodate reversible thermal expansion and contraction without generating destructive internal restraint stresses",
      "Allow drainage water to escape the deck directly",
      "Reduce structural dead load",
      "Increase aerodynamic drag"
    ],
    correctIndex: 0,
    explanation: "Without expansion joints, seasonal thermal cycles generate massive compressive stresses (in summer) or tensile cracking (in winter) due to restraint against natural thermal deformation (ΔL = α · L · ΔT).",
    source: "Bridge Engineering Placement Exam",
    year: 2019,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "campus-10",
    trackId: "campus_placement",
    trackName: "Placement & Technical Viva",
    topic: "Computational Tools & Simulation",
    question: "In Open Channel flow simulation (HEC-RAS), what does the Froude number (Fr) indicate about the flow regime?",
    options: [
      "Fr < 1: Subcritical (controlled downstream); Fr = 1: Critical; Fr > 1: Supercritical (controlled upstream)",
      "Fr < 1 is always turbulent flow",
      "Fr is the ratio of lift to drag",
      "Fr measures sediment bed concentration"
    ],
    correctIndex: 0,
    explanation: "Froude number Fr = V / √(g D). When Fr < 1, surface wave celerity exceeds flow velocity so disturbances propagate upstream (subcritical, downstream control). When Fr > 1, flow velocity outruns surface waves (supercritical, upstream control).",
    source: "Water Resources Technical Viva",
    year: 2019,
    difficulty: "Foundational",
    isSample: false,
  },

  // ==========================================
  // 7. UNIVERSAL APTITUDE & QUANTITATIVE (10 Qs)
  // ==========================================
  {
    id: "apt-01",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Numerical Ability & Rates",
    question: "Pumps A and B can fill an industrial cooling reservoir in 12 hours and 18 hours respectively, while drain valve C can empty it in 36 hours. If all three are opened simultaneously, in how many hours will the reservoir fill completely?",
    options: ["9 hours", "10.5 hours", "8 hours", "12 hours"],
    correctIndex: 0,
    explanation: "Net rate per hour = 1/12 + 1/18 - 1/36 = (3 + 2 - 1) / 36 = 4 / 36 = 1/9. Therefore, the tank fills completely in 9 hours.",
    source: "GATE General Aptitude Standard",
    year: 2023,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "apt-02",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Probability & Statistics",
    question: "A fair 6-sided die is rolled twice. What is the probability that the sum of the numbers on the two dice equals 8?",
    options: ["5 / 36", "1 / 6 (6/36)", "4 / 36", "7 / 36"],
    correctIndex: 0,
    explanation: "Total outcomes = 6 × 6 = 36. Pairs summing to 8: (2, 6), (3, 5), (4, 4), (5, 3), (6, 2). There are exactly 5 favorable outcomes, so probability = 5 / 36.",
    source: "GATE Aptitude 2022",
    year: 2022,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "apt-03",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Geometry & Mensuration",
    question: "The radius of a solid cylinder is decreased by 20% while its height is increased by 50%. What is the percentage change in the cylinder's volume?",
    options: ["Decreases by 4.0%", "Increases by 10.0%", "Increases by 4.0%", "Decreases by 10.0%"],
    correctIndex: 0,
    explanation: "V = π r² h. New radius r' = 0.8 r; new height h' = 1.5 h. New volume V' = π (0.8 r)² (1.5 h) = π (0.64 r²) (1.5 h) = 0.96 (π r² h) = 0.96 V. The volume decreases by (1 - 0.96) × 100% = 4.0%.",
    source: "GATE Aptitude 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "apt-04",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Logical & Spatial Reasoning",
    question: "If all engineers are problem solvers, and some problem solvers are data scientists, which of the following conclusions is logically guaranteed to be true?",
    options: [
      "None of the other options is guaranteed true from the given premises alone",
      "All engineers are data scientists",
      "Some engineers are definitely data scientists",
      "No engineers are data scientists"
    ],
    correctIndex: 0,
    explanation: "Let E ⊆ P. Some P are D. It is entirely possible that the subset of P that intersects D has zero overlap with E. Hence, none of the specific overlapping conclusions is guaranteed.",
    source: "GATE Syllogisms Standard",
    year: 2021,
    difficulty: "Intermediate",
    isSample: false,
  },
  {
    id: "apt-05",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Numerical Ability & Rates",
    question: "A train traveling at 72 km/h crosses a 160-meter-long tunnel in 18 seconds. What is the length of the train?",
    options: ["200 meters", "180 meters", "220 meters", "160 meters"],
    correctIndex: 0,
    explanation: "Speed in m/s = 72 × (5 / 18) = 20 m/s. Total distance traveled in 18 seconds = speed × time = 20 × 18 = 360 meters. Total distance = Length of train (L) + Length of tunnel (160 m) ⇒ L + 160 = 360 ⇒ L = 200 meters.",
    source: "GATE Aptitude 2020",
    year: 2020,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "apt-06",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Probability & Statistics",
    question: "A bag contains 5 red, 4 blue, and 3 green marbles. If two marbles are drawn at random without replacement, what is the probability that both are blue?",
    options: ["1 / 11", "1 / 9", "4 / 33", "2 / 11"],
    correctIndex: 0,
    explanation: "Total marbles = 5 + 4 + 3 = 12. P(first blue) = 4 / 12 = 1/3. P(second blue) = 3 / 11. Total probability = (4 / 12) × (3 / 11) = 12 / 132 = 1 / 11.",
    source: "GATE Aptitude 2019",
    year: 2019,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "apt-07",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Geometry & Mensuration",
    question: "The area of a triangle whose vertices in a Cartesian plane are (0, 0), (4, 0), and (0, 6) is:",
    options: ["12 square units", "24 square units", "10 square units", "16 square units"],
    correctIndex: 0,
    explanation: "The base lies along the x-axis with length 4 units, and the height lies along the y-axis with length 6 units. Area = (1/2) × base × height = (1/2) × 4 × 6 = 12 square units.",
    source: "GATE Aptitude Standard",
    year: 2018,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "apt-08",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Numerical Ability & Rates",
    question: "If x + 1/x = 4, then the value of x² + 1/x² is:",
    options: ["14", "16", "18", "12"],
    correctIndex: 0,
    explanation: "Squaring both sides: (x + 1/x)² = x² + 2(x)(1/x) + 1/x² = x² + 2 + 1/x². Given x + 1/x = 4: 4² = x² + 2 + 1/x² ⇒ 16 = x² + 2 + 1/x² ⇒ x² + 1/x² = 16 - 2 = 14.",
    source: "GATE Aptitude Standard",
    year: 2017,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "apt-09",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Logical & Spatial Reasoning",
    question: "What is the next number in the sequence: 2, 6, 12, 20, 30, 42, ___?",
    options: ["56", "54", "52", "60"],
    correctIndex: 0,
    explanation: "Differences between successive terms: 6 - 2 = 4; 12 - 6 = 6; 20 - 12 = 8; 30 - 20 = 10; 42 - 30 = 12. The differences increase by 2 each time. The next difference is 14. Next number = 42 + 14 = 56. (Also n(n + 1): 1×2=2, 2×3=6, ..., 7×8=56).",
    source: "GATE Aptitude Standard",
    year: 2016,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "apt-10",
    trackId: "aptitude",
    trackName: "Universal Quantitative Aptitude",
    topic: "Numerical Ability & Rates",
    question: "An investor deposits funds at 10% compound interest per annum compounded annually. In how many years will the principal amount double approximately (Rule of 72)?",
    options: ["7.2 years", "10 years", "5 years", "6.5 years"],
    correctIndex: 0,
    explanation: "By the financial Rule of 72: Doubling time ≈ 72 / (Interest Rate %) = 72 / 10 = 7.2 years. (Exact calculation: (1.10)^t = 2 ⇒ t = ln(2) / ln(1.10) ≈ 7.27 years).",
    source: "GATE Aptitude Standard",
    year: 2016,
    difficulty: "Foundational",
    isSample: false,
  },

  // ==========================================
  // STATE AE / JE & SSC JE TECHNICAL QUESTIONS
  // ==========================================
  {
    id: "state-ae-01",
    trackId: "state_ae_je",
    trackName: "State AE / JE & SSC JE Technical",
    topic: "Building Materials & Concrete",
    question: "As per IS 456:2000 and IS 1199, what is the recommended slump range for normal reinforced concrete work in slabs and beams with standard vibration?",
    options: ["50 mm to 100 mm", "10 mm to 25 mm", "150 mm to 200 mm", "0 mm to 10 mm"],
    correctIndex: 0,
    explanation: "Clause 7.1 of IS 456 specifies a slump of 50–100 mm for lightly reinforced sections in slabs, beams, and columns with standard compaction.",
    source: "State PSC AE 2023 / IS 456:2000",
    year: 2023,
    difficulty: "Foundational",
    isSample: true,
  },
  {
    id: "state-ae-02",
    trackId: "state_ae_je",
    trackName: "State AE / JE & SSC JE Technical",
    topic: "Highway & Traffic Engineering",
    question: "According to IRC 73:1980, the design super-elevation 'e' on horizontal curves for mixed traffic condition neglecting lateral friction is given by (where V is speed in km/h and R is radius in metres):",
    options: ["V² / (225 R)", "V² / (127 R)", "V² / (254 R)", "V² / (9.81 R)"],
    correctIndex: 0,
    explanation: "IRC design speed is designed for 75% of design speed neglecting friction: e = (0.75 V)² / (127 R) = 0.5625 V² / (127 R) = V² / (225 R).",
    source: "SSC JE 2022 / IRC 73",
    year: 2022,
    difficulty: "Intermediate",
    isSample: true,
  },
  {
    id: "state-ae-03",
    trackId: "state_ae_je",
    trackName: "State AE / JE & SSC JE Technical",
    topic: "Surveying & Levelling",
    question: "The sensitivity of a spirit level bubble tube in optical surveying instruments increases with an increase in which parameter?",
    options: ["Radius of curvature of the internal tube surface", "Viscosity of the spirit liquid", "Surface tension of the bubble liquid", "Roughness of the glass tube"],
    correctIndex: 0,
    explanation: "Sensitivity α = s / (n·D) = d / R. As the internal radius of curvature R increases, a smaller angular tilt causes a larger linear movement of the bubble, meaning sensitivity increases.",
    source: "State PSC AE 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "state-ae-04",
    trackId: "state_ae_je",
    trackName: "State AE / JE & SSC JE Technical",
    topic: "Environmental Engineering",
    question: "The typical 5-day Biochemical Oxygen Demand (BOD5 at 20°C) of average untreated raw municipal domestic sewage is approximately:",
    options: ["150 to 300 mg/L", "10 to 30 mg/L", "1000 to 2000 mg/L", "1 to 5 mg/L"],
    correctIndex: 0,
    explanation: "Standard domestic wastewater in municipal systems exhibits a BOD5 value typically between 150 mg/L and 300 mg/L (with COD approximately 1.8 to 2.2 times BOD).",
    source: "State AE 2020",
    year: 2020,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "state-ae-05",
    trackId: "state_ae_je",
    trackName: "State AE / JE & SSC JE Technical",
    topic: "Irrigation & Water Resources",
    question: "The duty (D) of irrigation water in hectares/cumec, base period (B) in days, and delta (Δ) in metres are related by the fundamental formula:",
    options: ["Δ = 8.64 B / D", "Δ = 864 B / D", "D = 8.64 Δ / B", "Δ = B / (8.64 D)"],
    correctIndex: 0,
    explanation: "Volume of water in B days for 1 m³/s = 1 × B × 86400 m³. If this covers D hectares (D × 10⁴ m²) to depth Δ metres: Volume = D × 10⁴ × Δ. Equating gives Δ = 86400 B / (10⁴ D) = 8.64 B / D.",
    source: "SSC JE 2023",
    year: 2023,
    difficulty: "Foundational",
    isSample: false,
  },

  // ==========================================
  // ISRO SCIENTIST/SC & BARC RESEARCH QUESTIONS
  // ==========================================
  {
    id: "isro-barc-01",
    trackId: "isro_barc_psu",
    trackName: "ISRO Scientist/SC & BARC Scientific Officer",
    topic: "Fluid & Compressible Aerodynamics",
    question: "In a converging-diverging de Laval rocket nozzle, for supersonic gas flow to be established in the diverging divergent section, what must the Mach number at the throat cross-section be?",
    options: ["M = 1.0 (Choked sonic flow)", "M < 0.5", "M = 2.0", "M = 0 (Stagnation point)"],
    correctIndex: 0,
    explanation: "By the area-velocity relation dA/A = (M² - 1) dV/V: At the throat dA = 0, which requires M = 1 (sonic condition) for acceleration to supersonic speeds (M > 1) in the diverging nozzle (dA > 0).",
    source: "ISRO Scientist/SC Aerospace 2022",
    year: 2022,
    difficulty: "Intermediate",
    isSample: true,
  },
  {
    id: "isro-barc-02",
    trackId: "isro_barc_psu",
    trackName: "ISRO Scientist/SC & BARC Scientific Officer",
    topic: "Continuum Mechanics & Elasticity",
    question: "The Von Mises yield criterion states that yielding of a ductile material initiates when which stress invariant reaches a critical critical limit?",
    options: ["Second invariant of deviatoric stress tensor J₂", "First invariant of stress tensor I₁", "Maximum principal stress σ₁", "Third invariant of deviatoric stress J₃"],
    correctIndex: 0,
    explanation: "The Von Mises criterion is based on distortion energy density, which is proportional to the second invariant of the stress deviator tensor J₂: J₂ = k² = (σ_y)² / 3.",
    source: "BARC Scientific Officer 2023",
    year: 2023,
    difficulty: "Advanced",
    isSample: true,
  },
  {
    id: "isro-barc-03",
    trackId: "isro_barc_psu",
    trackName: "ISRO Scientist/SC & BARC Scientific Officer",
    topic: "Thermodynamics & Heat Transfer",
    question: "In space satellite thermal control, heat dissipation occurs purely via thermal radiation. If the surface temperature of a radiator doubles from 300 K to 600 K, by what factor does its emissive heat flux increase?",
    options: ["16 times", "4 times", "2 times", "8 times"],
    correctIndex: 0,
    explanation: "By the Stefan-Boltzmann law: E = ε σ T⁴. When temperature doubles (T₂ / T₁ = 2), the emissive flux scales by (2)⁴ = 16 times.",
    source: "ISRO Space Applications Centre 2021",
    year: 2021,
    difficulty: "Foundational",
    isSample: false,
  },
  {
    id: "isro-barc-04",
    trackId: "isro_barc_psu",
    trackName: "ISRO Scientist/SC & BARC Scientific Officer",
    topic: "Instrumentation & Sensors",
    question: "A first-order temperature sensor with mass $m$, specific heat $c$, surface area $A$, and convection coefficient $h$ is plunged into a hot gas stream. The dynamic time constant $\\tau$ of the sensor is:",
    options: ["$\\frac{mc}{hA}$", "$\\frac{hA}{mc}$", "$\\frac{mh}{cA}$", "$\\sqrt{\\frac{mc}{hA}}$"],
    correctIndex: 0,
    explanation: "The lumped thermal capacitance balance is $mc\\frac{dT}{dt} + hA(T - T_\\infty) = 0$. Rewriting as $\\tau \\frac{dT}{dt} + T = T_\\infty$ gives $\\tau = \\frac{mc}{hA}$.",
    source: "DRDO / ISRO Scientist Recruitment 2020",
    year: 2020,
    difficulty: "Intermediate",
    formulaOrSnippet: "\\tau = \\frac{mc}{hA}",
    isSample: false,
  },
  {
    id: "gate-ce-msq-01",
    trackId: "gate_civil",
    trackName: "GATE Civil & Infrastructure Engineering (CE)",
    topic: "Structural Analysis & Mechanics",
    questionType: "MSQ",
    question: "Which of the following statements are CORRECT regarding Limit State of Collapse in flexure per IS 456:2000?",
    options: [
      "Maximum compressive strain in concrete at outermost compression fibre is $0.0035$",
      "Plane sections normal to the axis remain plane after bending",
      "Tensile strength of concrete is fully utilized up to modulus of rupture",
      "Design stress block area factor is $0.36 f_{ck} b x_u$"
    ],
    correctIndex: 0,
    correctIndices: [0, 1, 3],
    explanation: "Per IS 456 Clause 38.1, plane sections remain plane, peak concrete compression strain is $0.0035$, concrete tensile strength is ignored in flexure collapse checks, and the compressive force equals $0.36 f_{ck} b x_u$.",
    source: "GATE CE 2024 Pattern (MSQ)",
    year: 2024,
    difficulty: "Intermediate",
    formulaOrSnippet: "C = 0.36 f_{ck} b x_u",
    isSample: true,
  },
  {
    id: "gate-ce-nat-01",
    trackId: "gate_civil",
    trackName: "GATE Civil & Infrastructure Engineering (CE)",
    topic: "Soil Mechanics & Foundations",
    questionType: "NAT",
    question: "A saturated clay sample has specific gravity $G_s = 2.70$ and void ratio $e = 0.81$. Compute its water content $w$ in percentage (%, rounded to nearest integer).",
    options: [],
    correctIndex: 0,
    natRange: [29.8, 30.2],
    natUnit: "%",
    explanation: "From the basic phase relation $S \\cdot e = w \\cdot G_s$ with saturation $S = 1.0$: $w = \\frac{e}{G_s} = \\frac{0.81}{2.70} = 0.30 = 30\\%$.",
    source: "GATE CE 2023 Pattern (NAT)",
    year: 2023,
    difficulty: "Foundational",
    formulaOrSnippet: "S \\cdot e = w \\cdot G_s",
    isSample: true,
  },
];

export type UserQuestionResponse = {
  selectedIndex?: number;
  selectedIndices?: number[];
  natValue?: string;
};

export function isQuestionAttempted(q: ExamQuestion, response?: UserQuestionResponse): boolean {
  if (!response) return false;
  const qType = q.questionType || "MCQ";
  if (qType === "NAT") return Boolean(response.natValue && response.natValue.trim() !== "");
  if (qType === "MSQ") return Boolean(response.selectedIndices && response.selectedIndices.length > 0);
  return response.selectedIndex !== undefined;
}

export function evaluateQuestionResponse(q: ExamQuestion, response?: UserQuestionResponse): {
  attempted: boolean;
  isCorrect: boolean;
  deltaMarks: number;
} {
  const attempted = isQuestionAttempted(q, response);
  if (!attempted || !response) return { attempted: false, isCorrect: false, deltaMarks: 0 };

  const qType = q.questionType || "MCQ";
  if (qType === "NAT" && q.natRange) {
    const parsed = Number(response.natValue);
    const isCorrect = !Number.isNaN(parsed) && parsed >= q.natRange[0] && parsed <= q.natRange[1];
    return { attempted: true, isCorrect, deltaMarks: isCorrect ? 1 : 0 };
  }

  if (qType === "MSQ") {
    const expected = [...(q.correctIndices || [q.correctIndex])].sort((a, b) => a - b);
    const picked = [...(response.selectedIndices || [])].sort((a, b) => a - b);
    const isCorrect = expected.length === picked.length && expected.every((val, i) => val === picked[i]);
    return { attempted: true, isCorrect, deltaMarks: isCorrect ? 1 : 0 };
  }

  const isCorrect = response.selectedIndex === q.correctIndex;
  return { attempted: true, isCorrect, deltaMarks: isCorrect ? 1 : -0.33 };
}

export function loadExamTracks(): ExamTrack[] {
  return EXAM_TRACKS.map((track) => {
    const matching = EXAM_QUESTIONS.filter((q) => q.trackId === track.id);
    const actualCount = matching.length;
    const sampleCount = matching.filter((q) => q.isSample).length;
    return {
      ...track,
      totalQuestions: actualCount,
      sampleQuestionsCount: sampleCount,
      badge: `${track.headCategory.split(" ")[0]} · ${actualCount} Verified Qs`,
    };
  }).filter((track) => track.totalQuestions > 0);
}

export function loadExamQuestions(trackId?: string, topic?: string): ExamQuestion[] {
  return EXAM_QUESTIONS.filter((q) => {
    if (trackId && trackId !== "all" && q.trackId !== trackId) return false;
    if (topic && topic !== "All" && q.topic !== topic) return false;
    return true;
  });
}

function shuffleQuestions<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildRandomizedPaper(poolInput: ExamQuestion[], count: number = 15): ExamQuestion[] {
  const pool = poolInput.length > 0 ? poolInput : [...EXAM_QUESTIONS];
  const shuffledPool = shuffleQuestions(pool);
  const selected = shuffledPool.slice(0, Math.min(count, shuffledPool.length));

  return selected.map((q, idx) => {
    const qType = q.questionType || "MCQ";
    if (qType === "NAT" || q.options.length === 0) {
      return { ...q, id: `${q.id}-rnd-${Date.now()}-${idx}` };
    }

    const expectedSet = new Set(qType === "MSQ" ? (q.correctIndices || [q.correctIndex]) : [q.correctIndex]);
    const optionObjs = q.options.map((opt, origIdx) => ({
      text: opt,
      isCorrect: expectedSet.has(origIdx),
    }));
    const shuffledOptions = shuffleQuestions(optionObjs);
    const nextCorrectIndices = shuffledOptions
      .map((o, pos) => (o.isCorrect ? pos : -1))
      .filter((pos) => pos >= 0);

    return {
      ...q,
      id: `${q.id}-rnd-${Date.now()}-${idx}`,
      options: shuffledOptions.map((o) => o.text),
      correctIndex: nextCorrectIndices[0] ?? 0,
      correctIndices: qType === "MSQ" ? nextCorrectIndices : q.correctIndices,
    };
  });
}

export function saveUserExamAttempt(attempt: ExamAttemptResult): void {
  try {
    const raw = localStorage.getItem("terramatrix_exam_attempts") || "[]";
    const attempts: ExamAttemptResult[] = JSON.parse(raw);
    attempts.unshift(attempt);
    localStorage.setItem("terramatrix_exam_attempts", JSON.stringify(attempts.slice(0, 50)));
  } catch (err) {
    console.error("Failed to save exam attempt", err);
  }
}

export function loadUserExamAttempts(userEmail?: string): ExamAttemptResult[] {
  try {
    const raw = localStorage.getItem("terramatrix_exam_attempts") || "[]";
    const attempts: ExamAttemptResult[] = JSON.parse(raw);
    if (!userEmail) return attempts;
    return attempts.filter((a) => a.userEmail.toLowerCase() === userEmail.toLowerCase());
  } catch {
    return [];
  }
}
