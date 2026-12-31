import type { EngineeringBranch } from "./knowledgeHubData";

export type StudioDiagramNode = {
  id: string;
  label: string;
  role: string;
  x: number; // percentage 10..90
  y: number; // percentage 15..85
  detail: string;
};

type StudioDiagramEdge = {
  from: string;
  to: string;
  label?: string;
};

type StudioFormulaCard = {
  label: string;
  latex: string;
  units: string;
  note: string;
};

type StudioFlashcard = {
  front: string;
  back: string;
};

type StudioCheckQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type TopicStudioPack = {
  slug: string;
  title: string;
  discipline: EngineeringBranch;
  subtitle: string;
  sources: string[];
  briefMarkdown: string;
  studyGuideSections: Array<{ heading: string; bullets: string[] }>;
  diagramNodes: StudioDiagramNode[];
  diagramEdges: StudioDiagramEdge[];
  formulaCards: StudioFormulaCard[];
  codeSnippet: {
    language: string;
    title: string;
    code: string;
  };
  flashcards: StudioFlashcard[];
  quickCheck: StudioCheckQuestion[];
  suggestedQuestions: string[];
  relatedExamTrack?: string;
};

export const DEFAULT_TOPIC_STUDIO_PACKS: TopicStudioPack[] = [
  {
    slug: "seismic-ductile-detailing",
    title: "Seismic Base Shear & Ductile Capacity Design",
    discipline: "Civil & Infrastructure",
    subtitle: "IS 1893:2016 Elastic-to-Inelastic Force Reduction & IS 13920 Strong-Column Weak-Beam Synthesis",
    sources: ["IS 1893 (Part 1):2016", "IS 13920:2016", "IS 456:2000"],
    briefMarkdown:
      "Modern earthquake-resistant structures are not designed to remain purely elastic under a Maximum Considered Earthquake (MCE); instead, controlled ductile yielding in beam ends dissipates seismic energy. IS 1893 scales down elastic demand by $2R$, while IS 13920 enforces flexural yielding before brittle shear failure or column soft-storey collapse.",
    studyGuideSections: [
      {
        heading: "Core Governing Logic",
        bullets: [
          "Design lateral force $V_B = A_h W$ depends on Zone factor ($Z$), Importance ($I$), Spectral acceleration ($S_a/g$), and Response Reduction ($R$).",
          "Elastic seismic load for Design Basis Earthquake (DBE) takes $Z/2$, further divided by $R$ to rely on inelastic ductility and overstrength.",
          "Strong-Column Weak-Beam (SCWB) requires $\\sum M_c \\ge 1.4 \\sum M_b$ at every beam-column joint so plastic hinges form in beams rather than columns.",
        ],
      },
      {
        heading: "High-Frequency Exam & Design Traps",
        bullets: [
          "Trap 1: Confusing fundamental period $T_a$ equations—bare RC MRF uses $0.075 h^{0.75}$, whereas infill frame uses $0.09 h / \\sqrt{d}$.",
          "Trap 2: Omitting 135° seismic hooks with $6 d_b$ (min 65 mm) extension inside confined column cores, leading to cover spalling failure.",
          "Trap 3: Ignoring $0.4 f_{ck}$ axial stress limits or lap splices within $2d$ plastic hinge zones.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "ground",
        label: "Seismic Zone (Z) & Soil Type",
        role: "Input Hazard",
        x: 18,
        y: 26,
        detail: "Zone II (0.10) to Zone V (0.36) + Rocky/Medium/Soft Soil defines elastic spectral acceleration Sa/g.",
      },
      {
        id: "period",
        label: "Natural Period Ta & Sa/g",
        role: "Dynamic Filter",
        x: 50,
        y: 26,
        detail: "Building height h and lateral stiffness set Ta; shorter stiff buildings attract higher spectral plateau (2.5).",
      },
      {
        id: "baseshear",
        label: "Design Shear Ah & VB",
        role: "Force Demand",
        x: 82,
        y: 26,
        detail: "Ah = (Z/2)*(I/R)*(Sa/g). Higher ductility factor R (e.g. 5 for SMRF) lowers elastic force demand.",
      },
      {
        id: "scwb",
        label: "Capacity Design (ΣMc ≥ 1.4 ΣMb)",
        role: "Plastic Mechanism",
        x: 34,
        y: 74,
        detail: "Guarantees flexural hinges form in beams across multiple storeys rather than forming a brittle soft-storey column mechanism.",
      },
      {
        id: "confine",
        label: "Confined Shear Loops (135°)",
        role: "Core Ductility",
        x: 70,
        y: 74,
        detail: "Close hoop spacing lo prevents longitudinal bar buckling and keeps concrete core triaxially confined.",
      },
    ],
    diagramEdges: [
      { from: "ground", to: "period", label: "Spectrum" },
      { from: "period", to: "baseshear", label: "Z·I / 2R" },
      { from: "baseshear", to: "scwb", label: "Distribution" },
      { from: "scwb", to: "confine", label: "Shear Capacity" },
    ],
    formulaCards: [
      {
        label: "Design Horizontal Seismic Coefficient",
        latex: "$$A_h = \\frac{Z}{2} \\cdot \\frac{I}{R} \\cdot \\frac{S_a}{g}$$",
        units: "Dimensionless",
        note: "Minimum $A_h$ should not fall below $Z/2$ threshold criteria specified in IS 1893 Cl. 6.4.2.",
      },
      {
        label: "Strong-Column Weak-Beam Ratio",
        latex: "$$\\sum M_c \\ge 1.4 \\sum M_b$$",
        units: "kN·m",
        note: "Applied at each beam-column joint about both principal frame axes (IS 13920 Cl. 7.2).",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "IS 1893 Ah & Base Shear Quick Verifier",
      code: `def is1893_base_shear(Z: float, I: float, R: float, Sa_g: float, W_kN: float) -> float:
    Ah = (Z / 2.0) * (I / R) * Sa_g
    return round(Ah * W_kN, 2)

# Zone IV (0.24), Important hospital (1.5), SMRF (R=5.0), plateau Sa/g=2.5
print("Design Base Shear (kN):", is1893_base_shear(0.24, 1.5, 5.0, 2.5, 18000))`,
    },
    flashcards: [
      {
        front: "Why does IS 1893 divide the Zone Factor Z by 2?",
        back: "Because Z corresponds to the Maximum Considered Earthquake (MCE), whereas buildings are normally designed for the Design Basis Earthquake (DBE = MCE / 2).",
      },
      {
        front: "Why must transverse stirrups have 135° hooks instead of 90° bends in seismic zones?",
        back: "Once cyclic compression spalls off the unconfined outer cover concrete, 90° hooks open up and lose core confinement; 135° hooks anchored inside the core remain locked.",
      },
      {
        front: "What failure occurs if ΣMc < ΣMb at an intermediate storey?",
        back: "Column plastic hinges form at top and bottom of one storey, producing a dangerous soft-storey collapse mechanism.",
      },
    ],
    quickCheck: [
      {
        question: "For an SMRF frame (R = 5.0) in Zone IV (Z = 0.24) with I = 1.0 and Sa/g = 2.5, what is the design coefficient Ah?",
        options: ["0.030", "0.060", "0.120", "0.240"],
        correctIndex: 1,
        explanation: "Ah = (0.24 / 2) × (1.0 / 5.0) × 2.5 = 0.12 × 0.20 × 2.5 = 0.060.",
      },
      {
        question: "Under IS 13920:2016, the minimum ratio of sum of column moment capacities to beam moment capacities at a joint is:",
        options: ["1.0", "1.2", "1.4", "1.8"],
        correctIndex: 2,
        explanation: "IS 13920:2016 Clause 7.2 increased the required SCWB overstrength factor to 1.4.",
      },
    ],
    suggestedQuestions: [
      "Why is Z divided by 2 in IS 1893?",
      "Explain Strong-Column Weak-Beam ratio and 135 degree hooks",
      "What are the common exam traps in natural period Ta?",
    ],
    relatedExamTrack: "gate_civil",
  },
  {
    slug: "open-channel-hydraulic-jump",
    title: "Specific Energy, Critical Flow & Hydraulic Jump",
    discipline: "Civil & Infrastructure",
    subtitle: "Froude Number Regimes, Conjugate Depths & Stilling Basin Energy Dissipation",
    sources: ["Ven Te Chow Open-Channel Hydraulics", "IS 4997:1968", "CWC Spillway Design Notes"],
    briefMarkdown:
      "Open-channel flow changes regime across the Froude number $Fr = 1$. At minimum specific energy for a given discharge, flow passes through critical depth $y_c$. Downstream of high-head spillways, supercritical flow ($Fr_1 > 1$) jumps abruptly to subcritical depth ($Fr_2 < 1$), dissipating destructive kinetic energy inside a concrete stilling basin.",
    studyGuideSections: [
      {
        heading: "Physical Intuition & Momentum vs Energy",
        bullets: [
          "Conservation of Energy ($E = y + V^2/2g$) applies smoothly across gradual transitions and broad-crested weirs.",
          "Across a hydraulic jump, turbulent eddies cause large head loss ($\\Delta E$), so Energy is NOT conserved—Momentum ($M = Q\\rho V + \\bar{P}A$) must be used instead!",
          "In a rectangular channel, critical depth is $y_c = (q^2/g)^{1/3}$ and minimum specific energy is $E_{min} = 1.5 y_c$.",
        ],
      },
      {
        heading: "Common Traps to Avoid",
        bullets: [
          "Never equate $E_1 = E_2$ across a hydraulic jump; energy loss equals $(y_2 - y_1)^3 / (4 y_1 y_2)$.",
          "Always verify hydraulic depth $D = A / T$ for non-rectangular channels before computing Froude number $Fr = V / \\sqrt{g D}$.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "spillway",
        label: "Supercritical Toe Flow (Fr₁ > 1)",
        role: "High Kinetic Head",
        x: 18,
        y: 50,
        detail: "Shallow depth y1 with high velocity V1 leaving spillway chute or sluice gate.",
      },
      {
        id: "roller",
        label: "Turbulent Roller & Momentum Balance",
        role: "Energy Dissipation",
        x: 50,
        y: 50,
        detail: "Hydrostatic pressure + momentum flux balance fixes conjugate depth without requiring friction knowledge.",
      },
      {
        id: "tailwater",
        label: "Subcritical Tailwater (Fr₂ < 1)",
        role: "Safe Stilling Depth",
        x: 84,
        y: 50,
        detail: "Sequent depth y2 stabilizes flow to match downstream river stage and prevent riverbed scour.",
      },
    ],
    diagramEdges: [
      { from: "spillway", to: "roller", label: "Fr₁ > 1" },
      { from: "roller", to: "tailwater", label: "ΔE Loss" },
    ],
    formulaCards: [
      {
        label: "Belanger Conjugate Depth Equation",
        latex: "$$\\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8 Fr_1^2} - 1\\right)$$",
        units: "m / m",
        note: "Valid for horizontal rectangular frictionless channels.",
      },
      {
        label: "Energy Loss in Rectangular Jump",
        latex: "$$\\Delta E = \\frac{(y_2 - y_1)^3}{4 y_1 y_2}$$",
        units: "m (Head)",
        note: "Governs stilling basin efficiency and baffle block sizing.",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "Belanger Sequent Depth & Energy Loss Calculator",
      code: `import math

def hydraulic_jump(y1: float, V1: float, g: float = 9.81):
    Fr1 = V1 / math.sqrt(g * y1)
    y2 = 0.5 * y1 * (math.sqrt(1 + 8 * Fr1**2) - 1)
    dE = ((y2 - y1) ** 3) / (4 * y1 * y2)
    return round(Fr1, 2), round(y2, 3), round(dE, 3)

print("Fr1, y2 (m), Head Loss (m):", hydraulic_jump(0.4, 8.5))`,
    },
    flashcards: [
      {
        front: "Why do we use the Momentum equation rather than Bernoulli's Energy equation to derive y2/y1?",
        back: "Significant unknown mechanical energy ΔE is lost into heat and turbulence inside the jump roller, whereas net external pressure forces equal the change in momentum flux.",
      },
      {
        front: "What is the value of Froude number at critical depth?",
        back: "Fr = 1.0 exactly, corresponding to minimum specific energy for a given discharge.",
      },
    ],
    quickCheck: [
      {
        question: "For a rectangular channel with critical depth yc = 1.20 m, what is the minimum specific energy Emin?",
        options: ["1.20 m", "1.50 m", "1.80 m", "2.40 m"],
        correctIndex: 2,
        explanation: "For rectangular channels, Emin = 1.5 × yc = 1.5 × 1.20 = 1.80 m.",
      },
    ],
    suggestedQuestions: [
      "Why can't we use Energy conservation across a hydraulic jump?",
      "What is the Belanger conjugate depth formula?",
    ],
    relatedExamTrack: "gate_civil",
  },
  {
    slug: "sar-insar-earth-observation",
    title: "Multispectral Indices & InSAR Ground Deformation",
    discipline: "Earth & Geospatial Sciences",
    subtitle: "Spectral Reflectance Physics, NDVI/MNDWI Separation & Interferometric Phase Geometry",
    sources: ["ESA Sentinel-1/2 User Guides", "Lillesand Remote Sensing", "ISRO NRSC Training"],
    briefMarkdown:
      "Optical multispectral satellites separate vegetation, soil, and water via contrasting absorption and reflectance bands (e.g., NIR vs Red or SWIR), whereas Synthetic Aperture Radar (SAR) penetrates clouds to measure millimeter-scale terrain deformation through radar phase differences ($\\Delta \\phi$) along the satellite Line-of-Sight.",
    studyGuideSections: [
      {
        heading: "Key Analytical Principles",
        bullets: [
          "Healthy chlorophyll absorbs Red ($\\approx 0.66\\,\\mu m$) and reflects NIR ($\\approx 0.84\\,\\mu m$), pushing $NDVI > 0.4$.",
          "Built-up areas often appear falsely positive in standard green-NIR $NDWI$; Modified $MNDWI = (Green - SWIR)/(Green + SWIR)$ cleanly suppresses urban noise.",
          "InSAR line-of-sight displacement follows $\\Delta R = (\\lambda / 4\\pi) \\Delta \\phi_{def}$, after removing flat-earth, topographic (DEM), and atmospheric phase terms.",
        ],
      },
      {
        heading: "Field Traps",
        bullets: [
          "Coherence loss ($\\gamma < 0.2$) in dense tropical vegetation or flooded crops causes phase unwrapping errors.",
          "InSAR measures 1D displacement along radar Line-of-Sight (LOS), requiring ascending + descending passes to resolve vertical vs East-West motion.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "sensor",
        label: "Optical / SAR Satellite Pass",
        role: "Acquisition",
        x: 20,
        y: 50,
        detail: "Sentinel-2 captures optical/SWIR reflectance; Sentinel-1 C-band SAR records complex amplitude + phase.",
      },
      {
        id: "preprocess",
        label: "Radiometric & Orbit Calibration",
        role: "Correction",
        x: 52,
        y: 50,
        detail: "Top-of-atmosphere conversion or precise orbit + DEM topographic phase removal.",
      },
      {
        id: "product",
        label: "NDVI / MNDWI / LOS Velocity",
        role: "Decision Layer",
        x: 84,
        y: 50,
        detail: "Produces crop vigour maps, flood masks, or mm/yr dam and subsidence monitoring.",
      },
    ],
    diagramEdges: [
      { from: "sensor", to: "preprocess", label: "L1 Data" },
      { from: "preprocess", to: "product", label: "Index / Phase" },
    ],
    formulaCards: [
      {
        label: "Normalized Difference Vegetation Index",
        latex: "$$NDVI = \\frac{\\rho_{NIR} - \\rho_{Red}}{\\rho_{NIR} + \\rho_{Red}}$$",
        units: "[-1, +1]",
        note: "Values near 0 indicate bare soil/rock; negative values typically indicate water or cloud shadows.",
      },
      {
        label: "InSAR Line-of-Sight Displacement",
        latex: "$$\\Delta R = \\frac{\\lambda}{4\\pi} \\cdot \\Delta \\phi_{\\text{def}}$$",
        units: "mm",
        note: "For Sentinel-1 C-band ($\\lambda \\approx 56\\,\\text{mm}$), one $2\\pi$ fringe equals $28\\,\\text{mm}$ half-wavelength motion.",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "MNDWI Water Mask & SAR Displacement Check",
      code: `import math

def compute_mndwi(green: float, swir: float) -> float:
    return (green - swir) / (green + swir + 1e-9)

def insar_los_mm(delta_phi_rad: float, wavelength_mm: float = 55.46) -> float:
    return (wavelength_mm / (4.0 * math.pi)) * delta_phi_rad

print("MNDWI:", round(compute_mndwi(0.12, 0.03), 3))
print("Full 2*pi C-band fringe (mm):", round(insar_los_mm(2 * math.pi), 2))`,
    },
    flashcards: [
      {
        front: "Why does MNDWI outperform standard NDWI in urban flood mapping?",
        back: "Using SWIR instead of NIR strongly suppresses high NIR reflectance from concrete roofs and roads, isolating open water cleanly.",
      },
      {
        front: "What is one fringe (2π phase cycle) displacement in Sentinel-1 C-band InSAR?",
        back: "Half the radar wavelength: λ/2 ≈ 28 mm along the satellite Line-of-Sight.",
      },
    ],
    quickCheck: [
      {
        question: "If Sentinel-1 wavelength λ is 56 mm, one complete 2π phase cycle corresponds to how much Line-of-Sight displacement?",
        options: ["14 mm", "28 mm", "56 mm", "112 mm"],
        correctIndex: 1,
        explanation: "ΔR = (λ / 4π) × 2π = λ / 2 = 56 / 2 = 28 mm.",
      },
    ],
    suggestedQuestions: [
      "How does MNDWI reduce urban noise?",
      "Why does Sentinel-1 InSAR measure only 1D LOS displacement?",
    ],
    relatedExamTrack: "gate_civil",
  },
  {
    slug: "pinn-scientific-ml",
    title: "Physics-Informed Neural Networks & Numerical Conditioning",
    discipline: "Computer Science & AI",
    subtitle: "Embedding Conservation Laws & Automatic Differentiation Inside Neural PDE Surrogates",
    sources: ["Raissi et al. (2019) JCP", "Strang Linear Algebra", "MIT 18.06 Notes"],
    briefMarkdown:
      "Standard machine learning interpolates blindly when sensor measurements are sparse. Physics-Informed Neural Networks (PINNs) compute exact spatial and temporal derivatives of network outputs via automatic differentiation and penalize PDE residuals directly in the loss function alongside boundary and initial conditions.",
    studyGuideSections: [
      {
        heading: "Architecture & Optimization Behavior",
        bullets: [
          "Total Loss combines supervised data mismatch, interior PDE residual collocation points, and boundary/initial condition penalties.",
          "Condition number $\\kappa(A) = \\|A\\|\\|A^{-1}\\|$ dictates sensitivity of linear solvers and neural spectral bias across steep gradients.",
          "Dimensionless scaling of input coordinates ($x/L$, $t/T$) prevents gradient vanishing and improves Adam + L-BFGS convergence.",
        ],
      },
      {
        heading: "Pitfalls in Scientific ML",
        bullets: [
          "Using ReLU activations kills second-order derivatives ($\\nabla^2 u = 0$ almost everywhere); always use smooth $C^\\infty$ activations like `tanh` or `sin` for second-order PDEs.",
          "Unbalanced multi-term losses cause the boundary constraint to be ignored unless weighted carefully.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "coords",
        label: "Normalized (x, t) Collocation Points",
        role: "Inputs",
        x: 18,
        y: 50,
        detail: "Sampled across domain interior and boundaries without needing a structured FEM mesh.",
      },
      {
        id: "autodiff",
        label: "Smooth MLP + Autodiff (∂u/∂t, ∇²u)",
        role: "Differential Graph",
        x: 52,
        y: 50,
        detail: "Smooth tanh/GELU layers allow exact higher-order derivatives with respect to physical inputs.",
      },
      {
        id: "loss",
        label: "Data Loss + λ·PDE Residual",
        role: "Physics Constraint",
        x: 84,
        y: 50,
        detail: "Forces predictions to satisfy conservation of mass, momentum, or diffusion laws everywhere.",
      },
    ],
    diagramEdges: [
      { from: "coords", to: "autodiff", label: "Forward" },
      { from: "autodiff", to: "loss", label: "Residuals" },
    ],
    formulaCards: [
      {
        label: "Composite PINN Objective",
        latex: "$$\\mathcal{L} = \\mathcal{L}_{\\text{data}} + \\lambda_{\\text{PDE}}\\|\\mathcal{N}[u_\\theta]\\|^2_{\\Omega} + \\lambda_{\\text{BC}}\\|\\mathcal{B}[u_\\theta]\\|^2_{\\partial\\Omega}$$",
        units: "Dimensionless",
        note: "Requires $C^2$-smooth activations whenever $\\mathcal{N}$ includes diffusion or bending curvatures.",
      },
      {
        label: "Matrix Condition Number",
        latex: "$$\\kappa(A) = \\frac{\\sigma_{\\max}(A)}{\\sigma_{\\min}(A)}$$",
        units: "Ratio ≥ 1",
        note: "Large $\\kappa(A)$ amplifies floating-point perturbations during linear solves $Ax = b$.",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "1D Heat Equation Residual Formulation (PyTorch Pattern)",
      code: `# Smooth activation required so u_xx exists cleanly
# u_t = torch.autograd.grad(u, t, grad_outputs=ones, create_graph=True)[0]
# u_x = torch.autograd.grad(u, x, grad_outputs=ones, create_graph=True)[0]
# u_xx = torch.autograd.grad(u_x, x, grad_outputs=ones, create_graph=True)[0]
# residual = u_t - alpha * u_xx
# loss_pde = torch.mean(residual ** 2)`,
    },
    flashcards: [
      {
        front: "Why does ReLU fail when solving a 2nd-order PDE (like diffusion or Euler-Bernoulli beam bending) with a PINN?",
        back: "ReLU is piecewise linear, so its second derivative ∂²u/∂x² is identically zero almost everywhere, destroying the PDE residual gradient.",
      },
      {
        front: "What does a matrix condition number κ(A) ≫ 1 indicate?",
        back: "The linear system is ill-conditioned: small measurement noise or rounding error in b causes large errors in the solved vector x.",
      },
    ],
    quickCheck: [
      {
        question: "Which activation function is unsuitable for solving a second-order Laplace or Heat PDE via a Physics-Informed Neural Network?",
        options: ["tanh", "sine (SIREN)", "ReLU", "GELU"],
        correctIndex: 2,
        explanation: "ReLU has zero second derivative almost everywhere, making ∂²u/∂x² vanish in automatic differentiation.",
      },
    ],
    suggestedQuestions: [
      "Why do PINNs avoid ReLU?",
      "What does condition number mean physically and numerically?",
    ],
    relatedExamTrack: "gate_cs_ai",
  },
  {
    slug: "terzaghi-consolidation-liquefaction",
    title: "Effective Stress, Consolidation & Soil Liquefaction",
    discipline: "Civil & Infrastructure",
    subtitle: "Terzaghi 1D Pore Pressure Dissipation, $C_v$ Time Factor & Undrained Cyclic Mobility",
    sources: ["Terzaghi & Peck Soil Mechanics", "IS 2720 / IS 6403", "Kramer Geotechnical Earthquake Engg"],
    briefMarkdown:
      "Every mechanical property of saturated soil—shear strength and compressibility—is controlled by effective stress $\\sigma' = \\sigma - u$, NOT total stress. Slow drainage in clays governs long-term consolidation settlement ($T_v = C_v t / H_d^2$), whereas rapid earthquake cyclic loading in loose sands spikes pore pressure $u \\to \\sigma$, dropping effective stress and strength to zero (liquefaction).",
    studyGuideSections: [
      {
        heading: "Key Soil Mechanics Laws",
        bullets: [
          "Terzaghi Principle: $\\sigma' = \\sigma - u$. Rising groundwater level reduces $\\sigma'$ and bearing capacity significantly.",
          "Double drainage halves the longest drainage path $H_d = H/2$, cutting consolidation time to **one-fourth** ($t \\propto H_d^2$).",
          "For degree of consolidation $U \\le 60\\%$, $T_v \\approx \\frac{\\pi}{4}(U)^2$; for $U = 50\\%$, $T_v = 0.197$; for $U = 90\\%$, $T_v = 0.848$.",
        ],
      },
      {
        heading: "Exam & Design Traps",
        bullets: [
          "Forgetting to halve thickness $H$ for double-drained clay layers sandwiched between sand strata.",
          "Applying long-term effective-stress parameters ($c', \\phi'$) where short-term undrained clay loading ($\\phi_u = 0$) governs immediately after construction.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "load",
        label: "Sudden Load Δσ Applied",
        role: "t = 0",
        x: 18,
        y: 50,
        detail: "At instant of loading in saturated clay, excess pore water pressure Δu = Δσ carries 100% of load.",
      },
      {
        id: "drain",
        label: "Water Expulsion via Hd Path",
        role: "Diffusion",
        x: 52,
        y: 50,
        detail: "Excess pore pressure dissipates over time t governed by Cv and drainage boundary conditions (single vs double).",
      },
      {
        id: "settle",
        label: "Effective Stress σ' Transfer",
        role: "Settlement",
        x: 84,
        y: 50,
        detail: "Soil skeleton compresses until Δu → 0 and full Δσ' produces ultimate consolidation settlement.",
      },
    ],
    diagramEdges: [
      { from: "load", to: "drain", label: "Hydraulic Grad." },
      { from: "drain", to: "settle", label: "Tv = Cv·t/Hd²" },
    ],
    formulaCards: [
      {
        label: "Terzaghi Effective Stress",
        latex: "$$\\sigma' = \\sigma - u$$",
        units: "kPa",
        note: "When excess $u \\to \\sigma$ under cyclic seismic loading, $\\sigma' \\to 0$ triggers liquefaction.",
      },
      {
        label: "Dimensionless Time Factor",
        latex: "$$T_v = \\frac{C_v \\cdot t}{H_d^2}, \\quad T_{v,50\\%} = 0.197$$",
        units: "Dimensionless",
        note: "$H_d = H$ for single drainage; $H_d = H/2$ for double drainage.",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "1D Consolidation Time Estimator (IS / Terzaghi)",
      code: `def time_for_consolidation_days(Cv_cm2_s: float, thickness_m: float, double_drainage: bool, Tv: float = 0.197) -> float:
    Hd_cm = (thickness_m * 100.0) / (2.0 if double_drainage else 1.0)
    seconds = (Tv * Hd_cm * Hd_cm) / Cv_cm2_s
    return round(seconds / 86400.0, 1)

print("Days to 50% consolidation (double-drained 4m clay):", time_for_consolidation_days(2e-3, 4.0, True))`,
    },
    flashcards: [
      {
        front: "If a clay layer has sand above AND silt/sand below, how does consolidation time compare to single drainage?",
        back: "Because drainage path Hd = H/2 is halved and t ∝ Hd², consolidation completes 4× faster.",
      },
      {
        front: "What triggers soil liquefaction during an earthquake?",
        back: "Rapid undrained cyclic shear waves raise pore water pressure u until it equals total overburden stress σ, dropping effective stress σ' = σ − u to zero.",
      },
    ],
    quickCheck: [
      {
        question: "A 4 m saturated clay layer takes 400 days for 50% consolidation under single drainage. How long will it take for 50% consolidation under double drainage?",
        options: ["50 days", "100 days", "200 days", "800 days"],
        correctIndex: 1,
        explanation: "Double drainage halves Hd (4 m → 2 m), so t scales by (1/2)² = 1/4: 400 / 4 = 100 days.",
      },
    ],
    suggestedQuestions: [
      "Why does double drainage reduce consolidation time by 4x?",
      "Explain effective stress vs soil liquefaction",
    ],
    relatedExamTrack: "gate_civil",
  },
  {
    slug: "statistical-inference-bayesian",
    title: "Statistical Inference, Hypothesis Testing & Bayesian Updating",
    discipline: "General Engineering & Applied Sciences",
    subtitle: "Confidence Intervals, Type I/II Power Tradeoffs & Conjugate Posterior Estimation",
    sources: ["Montgomery & Runger Applied Statistics", "Gelman Bayesian Data Analysis"],
    briefMarkdown:
      "Experimental measurements and model validations across science, engineering, and analytics rely on distinguishing signal from sampling noise. Hypothesis testing quantifies false-positive risk ($\\alpha$) and statistical power ($1-\\beta$), whereas Bayesian updating treats prior beliefs as probability distributions updated linearly on log-odds or conjugate parameters as data arrive.",
    studyGuideSections: [
      {
        heading: "Core Governing Logic",
        bullets: [
          "Standard error of the sample mean decreases with sample size as $SE = s / \\sqrt{n}$, meaning cutting interval width in half requires $4\\times$ as many samples.",
          "A p-value measures $P(\\text{data as extreme or more} \\mid H_0)$, NOT $P(H_0 \\text{ is true} \\mid \\text{data})$.",
          "By Bayes' theorem, $\\text{Posterior} \\propto \\text{Likelihood} \\times \\text{Prior}$; Beta priors update analytically for Binomial success-failure experiments.",
        ],
      },
      {
        heading: "High-Frequency Analytical Traps",
        bullets: [
          "Trap 1: Interpreting statistical significance ($p < 0.05$) as practical effect size when $n$ is huge.",
          "Trap 2: Multiple-comparison p-hacking — testing 20 hypotheses at $\\alpha = 0.05$ yields a $1 - 0.95^{20} \\approx 64\\%$ chance of at least one false positive without Bonferroni/FDR adjustment.",
          "Trap 3: Confusing standard deviation ($\\sigma$) of raw data with standard error ($\\sigma/\\sqrt{n}$) of an estimator.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "sample",
        label: "Sample & Prior Design",
        role: "Data Collection",
        x: 16,
        y: 28,
        detail: "Select sample size n, randomization protocol, and null/alternative hypotheses before collecting observations.",
      },
      {
        id: "stat",
        label: "Test Statistic & SE",
        role: "Scale Normalization",
        x: 50,
        y: 28,
        detail: "Normalize signal against noise: t = (x̄ − μ₀) / (s / √n) with ν = n − 1 degrees of freedom.",
      },
      {
        id: "decision",
        label: "CI, p-Value & Power",
        role: "Frequentist Decision",
        x: 84,
        y: 28,
        detail: "Evaluate confidence interval width and α vs β risk rather than binary accept/reject cutoffs alone.",
      },
      {
        id: "bayes",
        label: "Posterior Updating",
        role: "Bayesian Synthesis",
        x: 50,
        y: 74,
        detail: "Combine prior distribution Beta(α₀, β₀) with k successes in n trials -> Beta(α₀ + k, β₀ + n − k).",
      },
    ],
    diagramEdges: [
      { from: "sample", to: "stat", label: "s / √n" },
      { from: "stat", to: "decision", label: "cdf tail" },
      { from: "sample", to: "bayes", label: "prior + k/n" },
      { from: "bayes", to: "decision", label: "credible interval" },
    ],
    formulaCards: [
      {
        label: "One-Sample t-Statistic",
        latex: "$$t = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}}$$",
        units: "Dimensionless",
        note: "Follows Student-t distribution with n−1 degrees of freedom for normal populations with unknown σ.",
      },
      {
        label: "Beta-Binomial Conjugate Posterior",
        latex: "$$\\alpha_{\\text{post}} = \\alpha_0 + k,\\quad \\beta_{\\text{post}} = \\beta_0 + (n - k)$$",
        units: "Pseudo-counts",
        note: "Posterior mean equals (α₀ + k) / (α₀ + β₀ + n).",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "Power, Confidence Interval & Beta Posterior Check",
      code: `import math

def mean_ci_95(x_bar: float, s: float, n: int, t_crit: float = 2.093) -> tuple[float, float]:
    margin = t_crit * (s / math.sqrt(n))
    return (round(x_bar - margin, 4), round(x_bar + margin, 4))

def beta_posterior(alpha0: float, beta0: float, k: int, n: int) -> dict[str, float]:
    a_post = alpha0 + k
    b_post = beta0 + (n - k)
    return {"alpha": a_post, "beta": b_post, "mean": round(a_post / (a_post + b_post), 4)}

print("95% CI:", mean_ci_95(52.4, 6.2, 20))
print("Posterior:", beta_posterior(2, 2, 18, 25))`,
    },
    flashcards: [
      {
        front: "To shrink the margin of error of a 95% confidence interval by half, by what factor must sample size n increase?",
        back: "By 4×, because margin of error is proportional to 1 / √n.",
      },
      {
        front: "Does p = 0.03 mean there is a 3% probability that the null hypothesis H0 is true?",
        back: "No. It means if H0 were true, a test statistic at least this extreme would occur in 3% of repeated experiments.",
      },
    ],
    quickCheck: [
      {
        question: "Starting from a uniform prior Beta(1, 1), you observe 7 successes in 10 independent trials. What is the posterior mean?",
        options: ["0.50", "0.67", "0.70", "0.75"],
        correctIndex: 1,
        explanation: "Posterior parameters are α = 1 + 7 = 8, β = 1 + 3 = 4; posterior mean = 8 / (8 + 4) = 8 / 12 ≈ 0.67.",
      },
    ],
    suggestedQuestions: [
      "What is the difference between p-value and posterior probability?",
      "Why does halving confidence interval width need 4x samples?",
    ],
    relatedExamTrack: "aptitude_verbal",
  },
  {
    slug: "thermodynamics-energy-carnot",
    title: "Thermodynamics, Energy Balances & Carnot Limits",
    discipline: "Mechanical & Aerospace",
    subtitle: "First Law Control Volumes, Entropy Generation & Second-Law Reversible Bounds",
    sources: ["Cengel & Boles Thermodynamics", "Moran & Shapiro Principles of Thermal Engineering"],
    briefMarkdown:
      "Every physical conversion system—from power turbines and heat pumps to battery packs and atmospheric engines—must satisfy both the First Law (conservation of energy) and the Second Law (entropy never decreases in an isolated system). Ideal Carnot efficiency establishes an absolute ceiling determined solely by absolute reservoir temperatures.",
    studyGuideSections: [
      {
        heading: "Core Governing Logic",
        bullets: [
          "Steady-Flow Energy Equation (SFEE) tracks heat rate $\\dot{Q}$, shaft work $\\dot{W}_s$, enthalpy $h$, kinetic energy $V^2/2$, and potential energy $gz$.",
          "Reversible Carnot heat-engine efficiency $\\eta_{\\max} = 1 - T_L / T_H$ requires reservoir temperatures strictly in Kelvin.",
          "Real machines exhibit irreversibilities (friction, finite $\\Delta T$ heat transfer, unrestrained expansion) quantified by entropy generation $\\dot{S}_{\\text{gen}} = \\dot{W}_{\\text{lost}}/T_0 > 0$.",
        ],
      },
      {
        heading: "High-Frequency Conceptual Traps",
        bullets: [
          "Trap 1: Substituting °C directly into $1 - T_L/T_H$ instead of converting to absolute Kelvin ($T_K = T_C + 273.15$).",
          "Trap 2: Confusing adiabatic ($\\delta Q = 0$) with isentropic ($ds = 0$); a process is isentropic only if BOTH adiabatic and reversible.",
          "Trap 3: Applying $C_p - C_v = R$ to incompressible liquids or solids where $C_p \\approx C_v$.",
        ],
      },
    ],
    diagramNodes: [
      {
        id: "reservoirs",
        label: "Hot & Cold Reservoirs (TH, TL)",
        role: "Boundary Conditions",
        x: 18,
        y: 28,
        detail: "Source temperature TH and sink temperature TL (in Kelvin) cap theoretical work extraction.",
      },
      {
        id: "sfee",
        label: "Control-Volume 1st Law",
        role: "Energy Conservation",
        x: 50,
        y: 28,
        detail: "Q̇ − Ẇ = Σ ṁ_out(h + V²/2 + gz) − Σ ṁ_in(h + V²/2 + gz).",
      },
      {
        id: "entropy",
        label: "Entropy Generation Sgen",
        role: "2nd Law Irreversibility",
        x: 84,
        y: 28,
        detail: "Sgen ≥ 0 measures lost work potential (Gouy-Stodola theorem: W_lost = T₀ Sgen).",
      },
      {
        id: "carnot",
        label: "Carnot Efficiency Bound",
        role: "Theoretical Ceiling",
        x: 50,
        y: 74,
        detail: "η_th ≤ 1 − TL/TH for engines; COP_R ≤ TL/(TH − TL) for refrigerators.",
      },
    ],
    diagramEdges: [
      { from: "reservoirs", to: "sfee", label: "Q̇_in, Q̇_out" },
      { from: "sfee", to: "entropy", label: "losses" },
      { from: "reservoirs", to: "carnot", label: "1 − TL/TH" },
      { from: "entropy", to: "carnot", label: "Sgen → 0 limit" },
    ],
    formulaCards: [
      {
        label: "Carnot Heat-Engine Efficiency",
        latex: "$$\\eta_{\\text{Carnot}} = 1 - \\frac{T_L}{T_H}$$",
        units: "Dimensionless (T in K)",
        note: "Requires absolute temperatures in Kelvin (or Rankine).",
      },
      {
        label: "Steady-Flow Enthalpy Work (Turbine)",
        latex: "$$\\dot{W}_{\\text{actual}} = \\eta_T \\dot{m} (h_1 - h_{2s})$$",
        units: "W (J/s)",
        note: "Isentropic efficiency ηT compares actual enthalpy drop against reversible adiabatic expansion.",
      },
    ],
    codeSnippet: {
      language: "python",
      title: "Carnot Limit & Refrigerator COP Calculator",
      code: `def carnot_metrics(t_hot_c: float, t_cold_c: float) -> dict[str, float]:
    th = t_hot_c + 273.15
    tl = t_cold_c + 273.15
    eta_max = 1.0 - (tl / th)
    cop_fridge = tl / (th - tl)
    cop_heatpump = th / (th - tl)
    return {
        "eta_carnot_pct": round(eta_max * 100, 2),
        "cop_refrigerator": round(cop_fridge, 2),
        "cop_heatpump": round(cop_heatpump, 2),
    }

print(carnot_metrics(627.0, 27.0))`,
    },
    flashcards: [
      {
        front: "Is every adiabatic process automatically isentropic?",
        back: "No. Irreversible adiabatic processes (like throttling valves or shock waves) generate entropy, so Δs > 0.",
      },
      {
        front: "How are reversible heat-pump COP and refrigerator COP related between the same two reservoirs?",
        back: "COP_HP = COP_R + 1 because Q_H = Q_L + W_net.",
      },
    ],
    quickCheck: [
      {
        question: "What is the maximum theoretical thermal efficiency of a heat engine operating between 627 °C and 27 °C?",
        options: ["33.3%", "52.8%", "66.7%", "95.7%"],
        correctIndex: 2,
        explanation: "TH = 627 + 273 = 900 K, TL = 27 + 273 = 300 K. η_max = 1 − 300/900 = 2/3 = 66.7%.",
      },
    ],
    suggestedQuestions: [
      "Why is an adiabatic process not always isentropic?",
      "Explain the Carnot limit vs real turbine efficiency",
    ],
  },
];

export type TutorContextSnippet = {
  source: string;
  text: string;
};

export function extractPackContextSnippets(pack: TopicStudioPack): TutorContextSnippet[] {
  const out: TutorContextSnippet[] = [
    { source: pack.sources[0] || pack.title, text: pack.briefMarkdown },
  ];
  pack.studyGuideSections.forEach((sec) => {
    sec.bullets.forEach((b) => out.push({ source: `${sec.heading}`, text: b }));
  });
  pack.formulaCards.forEach((f) => {
    out.push({ source: f.label, text: `${f.latex} (${f.units}) — ${f.note}` });
  });
  pack.flashcards.forEach((fc) => {
    out.push({ source: "Concept Check", text: `${fc.front} -> ${fc.back}` });
  });
  return out;
}

export function buildLocalGroundedReply(pack: TopicStudioPack, question: string): {
  answer: string;
  citations: string[];
  grounded: boolean;
} {
  const snippets = extractPackContextSnippets(pack);
  const terms = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const scored = snippets
    .map((s) => {
      const hay = `${s.source} ${s.text}`.toLowerCase();
      const score = terms.reduce((sum, w) => sum + (hay.includes(w) ? 1 : 0), 0);
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      grounded: false,
      citations: pack.sources.slice(0, 2),
      answer: `Not verified in the current "${pack.title}" reference pack. Ask about its governing formulas, exam traps, physical intuition, or cited standards (${pack.sources.join(", ")}).`,
    };
  }

  return {
    grounded: true,
    citations: Array.from(new Set(scored.map((x) => x.s.source))),
    answer: scored.map((x) => `[${x.s.source}] ${x.s.text}`).join("\n\n"),
  };
}
