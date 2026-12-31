export type InterviewPanelType =
  | "M.Tech / PhD Viva"
  | "PSU Technical Panel (ISRO / BARC / IOCL / NTPC)"
  | "Core Engineering & Computational Placement";

export type InterviewScenario = {
  id: string;
  discipline:
    | "Civil & Infrastructure"
    | "Water Resources & Hydraulics"
    | "Geospatial Intelligence"
    | "Computational & AI Engineering";
  panelType: InterviewPanelType;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  prepSeconds: number;
  title: string;
  prompt: string;
  contextHint: string;
  rubricChecklist: string[];
  modelAnswerPoints: string[];
  examinerFollowUps: string[];
  referenceStandards: string;
};

export const INTERVIEW_SCENARIOS: InterviewScenario[] = [
  {
    id: "viva-rc-ductility",
    discipline: "Civil & Infrastructure",
    panelType: "M.Tech / PhD Viva",
    difficulty: "Intermediate",
    prepSeconds: 90,
    title: "Ductile Detailing vs Strength in Seismic RC Frames",
    prompt:
      "Suppose an M25 reinforced concrete portal frame passes flexural strength checks under IS 456, yet fails in a post-earthquake assessment. Explain why strength alone does not guarantee seismic safety and how strong-column weak-beam capacity design prevents soft-storey collapse.",
    contextHint: "Frame your response around plastic hinge hierarchy, confinement reinforcement, and shear margin.",
    rubricChecklist: [
      "Distinguished flexural strength from curvature/displacement ductility",
      "Explained the Strong-Column Weak-Beam (SCWB) moment sum criterion",
      "Cited confining stirrup spacing and 135-degree hooks in plastic hinge zones",
      "Identified shear capacity vs flexural overstrength (capacity design)",
    ],
    modelAnswerPoints: [
      "Seismic forces are inertia-driven; designing elastically for full peak ground acceleration is uneconomical, so structures rely on controlled inelastic energy dissipation (response reduction factor R).",
      "Under IS 13920 capacity design, sum of column nominal flexural capacities at a joint must exceed 1.4 times the sum of beam capacities so plastic hinges form in ductile beams rather than axially loaded columns.",
      "Close confining hoops near joints restrain the concrete core, prevent longitudinal bar buckling, and stop brittle diagonal shear failure before flexural yielding develops.",
    ],
    examinerFollowUps: [
      "How does an unreinforced masonry infill wall accidentally create a short-column or soft-storey mechanism?",
      "What happens to ductility if you heavily over-reinforce the tension face of a beam?",
    ],
    referenceStandards: "IS 456:2000 · IS 1893 (Part 1) · IS 13920:2016",
  },
  {
    id: "psu-hecras-2d-dam",
    discipline: "Water Resources & Hydraulics",
    panelType: "PSU Technical Panel (ISRO / BARC / IOCL / NTPC)",
    difficulty: "Advanced",
    prepSeconds: 120,
    title: "1D vs 2D Unsteady Flood Routing & Courant Stability",
    prompt:
      "You are asked to model an earthen embankment breach over a wide alluvial floodplain with braided side-channels. Would you choose 1D Saint-Venant cross-sections, 2D shallow-water mesh, or a coupled 1D/2D model—and how do you prevent numerical blow-up at high Froude transitions?",
    contextHint: "Cover governing assumptions, DEM resolution, mesh refinement, and Courant-Friedrichs-Lewy (CFL) limits.",
    rubricChecklist: [
      "Justified 2D or coupled 1D/2D due to multi-directional overland floodplain spreading",
      "Explained Diffusion Wave vs Full Dynamic Momentum equations near steep breach fronts",
      "Stated Courant number (C = V * dt / dx) time-step stability selection",
      "Mentioned Manning's n calibration and breakline alignment along levees/roads",
    ],
    modelAnswerPoints: [
      "A 1D cross-section forces flow perpendicular to predefined section lines and misses lateral levee overtopping; a coupled 1D-channel / 2D-floodplain or full 2D sub-grid terrain mesh captures bi-directional spread.",
      "Near the breach jet where local accelerations and supercritical transitions occur, Full Shallow Water Equations (with convective acceleration & eddy viscosity) outperform the Diffusion Wave approximation.",
      "Keep Courant number near <= 1.0 using adaptive time steps, refine mesh cell faces along embankment crests with breaklines, and validate roughness against historical high-water marks.",
    ],
    examinerFollowUps: [
      "Why can coarse 30 m SRTM elevation data overestimate or underestimate urban flood depth compared with LiDAR/UAV DSM?",
      "What boundary condition sensitivity should you test downstream if rating curve data stops below peak flood stage?",
    ],
    referenceStandards: "CWC Guidelines for Dam Break Modeling · Saint-Venant & Shallow Water Equations",
  },
  {
    id: "geo-insar-dem",
    discipline: "Geospatial Intelligence",
    panelType: "PSU Technical Panel (ISRO / BARC / IOCL / NTPC)",
    difficulty: "Intermediate",
    prepSeconds: 90,
    title: "Multi-Temporal SAR Change Detection & Subsidence Accuracy",
    prompt:
      "Optical Sentinel-2 imagery is cloud-obscured during a monsoon landslide monitoring mission, so the team switches to Sentinel-1 C-band SAR. Explain what causes geometric layover/foreshortening in steep terrain and how temporal decorrelation affects InSAR subsidence estimates.",
    contextHint: "Connect side-looking radar geometry, orbit pass (ascending vs descending), and coherence thresholds.",
    rubricChecklist: [
      "Explained side-looking slant-range geometry vs nadir optical projection",
      "Distinguished foreshortening, layover, and radar shadow in steep slopes",
      "Identified vegetation/soil moisture change as temporal decorrelation driver",
      "Proposed Persistent Scatterer (PS-InSAR) or ascending+descending pass fusion",
    ],
    modelAnswerPoints: [
      "SAR measures slant-range distance rather than incidence angle; slopes facing the radar steeper than the look angle produce layover where peak returns arrive before base returns.",
      "Combining ascending and descending passes mitigates shadow blind spots and decomposes line-of-sight (LOS) motion into vertical and east-west components.",
      "Dense monsoon canopy shifts scatterer phase between acquisitions (low coherence); restricting phase unwrapping to coherent urban structures / rock outcrops (PS-InSAR) prevents false mm-level drift.",
    ],
    examinerFollowUps: [
      "Why does L-band SAR penetrate light vegetation canopy better than X-band or C-band?",
      "How do you convert raw wrapped interferometric phase (-pi to +pi) into physical surface displacement?",
    ],
    referenceStandards: "ESA Sentinel-1 Toolbox Workflows · ISRO Bhuvan / NISAR Interferometry Notes",
  },
  {
    id: "comp-fem-convergence",
    discipline: "Computational & AI Engineering",
    panelType: "Core Engineering & Computational Placement",
    difficulty: "Foundational",
    prepSeconds: 90,
    title: "Finite Element Mesh Convergence, Locking & Solver Verification",
    prompt:
      "During a Python/FEA beam bending audit, refining your linear quadrilateral mesh reduces displacement error at first, then stiffens unexpectedly under near-incompressible conditions. Diagnose shear/volumetric locking and explain how you verify a numerical solver against analytical benchmarks.",
    contextHint: "Focus on shape function order, Gauss integration points, and h-refinement vs p-refinement.",
    rubricChecklist: [
      "Diagnosed parasitic shear or volumetric locking in low-order Q4 elements",
      "Proposed reduced/selective integration, hourglass check, or Q8 quadratic elements",
      "Explained h-refinement convergence rate check on strain energy / stress invariants",
      "Cited equilibrium, boundary reaction check, and closed-form Euler-Bernoulli / Timoshenko validation",
    ],
    modelAnswerPoints: [
      "First-order Q4 elements enforce linear edge kinematics that cannot curve cleanly in bending, introducing spurious shear strain energy (shear locking) or locking as Poisson's ratio approaches 0.5.",
      "Switching to quadratic Q8/Q9 elements or selective reduced integration removes parasitic stiffness while keeping patch-test consistency and avoiding zero-energy hourglass modes.",
      "Verify every numerical pipeline with global force/moment equilibrium checks, mesh independence plots across >= 3 refinements, and comparison against an analytical benchmark.",
    ],
    examinerFollowUps: [
      "Why should stress extrapolation at Gauss integration points be checked rather than raw nodal averages near stress concentrations?",
      "When training a physics-informed neural surrogate on FEA outputs, how do you detect non-physical boundary extrapolation?",
    ],
    referenceStandards: "Cook et al. FEA Verification · ASME V&V 10 Verification Guide",
  },
  {
    id: "place-soil-liquefaction",
    discipline: "Civil & Infrastructure",
    panelType: "Core Engineering & Computational Placement",
    difficulty: "Intermediate",
    prepSeconds: 90,
    title: "Saturated Loose Sand Liquefaction & Ground Improvement Selection",
    prompt:
      "A river-bridge abutment site has 9 metres of saturated loose silty sand (N60 = 7, groundwater at 1.2 m depth) in Seismic Zone IV. Walk an interview panel through your liquefaction potential assessment and compare vibro-compaction, stone columns, and deep pile foundations.",
    contextHint: "Cover Cyclic Stress Ratio (CSR) vs Cyclic Resistance Ratio (CRR) and drainage vs densification mechanisms.",
    rubricChecklist: [
      "Checked susceptible soil gradation, saturation, and low SPT (N1)60 < 15",
      "Compared CSR (earthquake demand) against CRR (soil resistance) for Factor of Safety",
      "Accounted for fines content effect on vibro-compaction vs vibro-replacement stone columns",
      "Addressed pile downdrag / lateral spreading loads if deep piles pass through liquefiable strata",
    ],
    modelAnswerPoints: [
      "Undrained cyclic shear generates excess pore water pressure until effective stress drops to zero; compute Factor of Safety FS = CRR / CSR (Idriss-Boulanger or Seed-Idriss simplified method).",
      "Pure vibro-compaction loses efficiency when fines exceed ~15%; vibro-replacement stone columns provide both densification and rapid radial drainage paths to dissipate pore pressure.",
      "If using deep bored piles socketed into dense strata below 9 m, design piles for buckling loss of lateral soil support and kinematic bending from lateral spreading.",
    ],
    examinerFollowUps: [
      "Why do we apply overburden correction (CN) and energy correction to field SPT N-values before computing CRR?",
      "How does a shallow non-liquefiable clay crust above loose sand affect surface sand-boil manifestation vs foundation tilting?",
    ],
    referenceStandards: "IS 1893 Annex F · Idriss & Boulanger (2008) Liquefaction Procedures",
  },
];
