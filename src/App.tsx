import { useEffect, useRef, useState } from "react";
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  Compass,
  FileQuestion,
  Film,
  GraduationCap,
  LogIn,
  Menu,
  Moon,
  PlayCircle,
  Sun,
  UserRound,
  UsersRound,
  X,
  Zap,
} from "lucide-react";

import Home from "./pages/Home";
import StudentDashboard from "./pages/StudentDashboard";
import LearningVideos from "./pages/LearningVideos";
import ExamPractice from "./pages/ExamPractice";
import KnowledgeHub from "./pages/KnowledgeHub";
import TmaShorts from "./pages/TmaShorts";
import Webinars from "./pages/Webinars";
import Workshops from "./pages/Workshops";
import CourseDetail from "./pages/CourseDetail";
import InstructorPage from "./pages/InstructorPage";
import StudentLogin from "./pages/StudentLogin";
import StudentPortal from "./pages/StudentPortal";
import CourseClassroom from "./pages/CourseClassroom";
import InstructorLogin from "./pages/InstructorLogin";
import InstructorPortal from "./pages/InstructorPortal";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import AccessibilityStatement from "./pages/AccessibilityStatement";
import GrievancePortal from "./pages/GrievancePortal";
import NotFound from "./pages/NotFound";
import ConsentBanner from "./components/ConsentBanner";
import logo from "./assets/terramatrix-logo.png";
import { cachePublicBootstrap, hasAppsScriptRuntime, loadPublicBootstrap } from "./lib/appsScriptApi";
import "./styles/design-system.css";
import "./styles/mobile.css";

type ThemeMode = "light" | "dark";

const workspaceRoutes = ["/student-portal", "/student-classroom", "/instructor-portal", "/admin"];

function isWorkspacePath(pathname: string) {
  return workspaceRoutes.some((path) => pathname.startsWith(path));
}

function AppRoutes() {
  const location = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compactUi, setCompactUi] = useState(() => {
    const shortSide = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
    const mobileAgent = /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(navigator.userAgent);
    return mobileAgent || window.matchMedia("(max-width: 900px)").matches || (navigator.maxTouchPoints > 0 && shortSide <= 900);
  });
  const [bootState, setBootState] = useState<"loading" | "ready" | "warning">("loading");
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem("terramatrix_theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const exploreRef = useRef<HTMLDivElement | null>(null);
  const eventsRef = useRef<HTMLDivElement | null>(null);
  const loginRef = useRef<HTMLDivElement | null>(null);
  const [studentSession, setStudentSession] = useState<{ email: string; name?: string } | null>(null);
  const [instructorSession, setInstructorSession] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const checkSession = () => {
      try {
        const raw = localStorage.getItem("terramatrix_student_login") || sessionStorage.getItem("terramatrix_student_login");
        if (raw) {
          const parsed = JSON.parse(raw);
          setStudentSession(parsed?.email ? parsed : null);
        } else {
          setStudentSession(null);
        }
      } catch {
        setStudentSession(null);
      }

      try {
        const raw = localStorage.getItem("terramatrix_instructor_login") || sessionStorage.getItem("terramatrix_instructor_login");
        if (raw) {
          const parsed = JSON.parse(raw);
          setInstructorSession(parsed?.name ? parsed : null);
        } else {
          setInstructorSession(null);
        }
      } catch {
        setInstructorSession(null);
      }
    };

    checkSession();
    window.addEventListener("storage", checkSession);
    return () => window.removeEventListener("storage", checkSession);
  }, [location.pathname]);

  const closeMenus = () => {
    setLoginOpen(false);
    setExploreOpen(false);
    setEventsOpen(false);
    setMobileOpen(false);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("terramatrix_theme", theme);
  }, [theme]);

  useEffect(() => {
    const updateCompactUi = () => {
      const shortSide = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
      const mobileAgent = /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(navigator.userAgent);
      setCompactUi(mobileAgent || window.matchMedia("(max-width: 900px)").matches || (navigator.maxTouchPoints > 0 && shortSide <= 900));
    };

    updateCompactUi();
    window.addEventListener("resize", updateCompactUi);
    window.addEventListener("orientationchange", updateCompactUi);
    return () => {
      window.removeEventListener("resize", updateCompactUi);
      window.removeEventListener("orientationchange", updateCompactUi);
    };
  }, []);

  useEffect(() => {
    if (!compactUi || !mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [compactUi, mobileOpen]);

  useEffect(() => {
    closeMenus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      if (!hasAppsScriptRuntime()) {
        setBootState("ready");
        return;
      }
      try {
        await loadPublicBootstrap();
        if (active) setBootState("ready");
      } catch (error) {
        console.error("TerraMatrix public data could not be loaded.", error);
        cachePublicBootstrap({
          settings: [], categories: [], courses: [], instructors: [], learningVideos: [], webinars: [], workshops: [], learningTools: [],
        });
        if (active) setBootState("warning");
      }
    };
    void bootstrap();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (exploreRef.current && !exploreRef.current.contains(target)) setExploreOpen(false);
      if (eventsRef.current && !eventsRef.current.contains(target)) setEventsOpen(false);
      if (loginRef.current && !loginRef.current.contains(target)) setLoginOpen(false);
    };
    const keydown = (event: KeyboardEvent) => { if (event.key === "Escape") closeMenus(); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keydown);
    };
  }, []);

  if (bootState === "loading") {
    return (
      <div className="tm3-bootstrap" role="status" aria-live="polite">
        <div className="tm3-bootstrap__brand"><img src={logo} alt="" /></div>
        <div>
          <span>TerraMatrix Academy</span>
          <strong>Preparing your engineering intelligence platform</strong>
          <div className="tm3-loader"><i /></div>
        </div>
      </div>
    );
  }

  const workspace = isWorkspacePath(location.pathname);

  return (
    <div className={`tm3-app ${workspace ? "tm3-app--workspace" : ""} ${compactUi ? "tm3-app--compact" : ""}`}>
      <a className="tm3-skip" href="#tm-main-content">Skip to main content</a>

      {!workspace && (
        <>
          <div className="tm3-topline">
            <span>Engineering Intelligence Platform</span>
            <span className="tm3-topline__message">Learn · Practice · Certify</span>
            <Link to="/student">Explore programmes <ArrowUpRight size={14} /></Link>
          </div>

          <header className="tm3-header">
            <div className="tm3-header__inner">
              <div className="tm3-header__left">
                <Link to="/" className="tm3-brand" onClick={closeMenus}>
                  <img src={logo} alt="TerraMatrix Academy" />
                  <span>
                    <strong>TerraMatrix</strong>
                    <small>Academy</small>
                  </span>
                </Link>

                <nav id="tm3-primary-navigation" className="tm3-nav tm3-nav--desktop" aria-label="Primary navigation">
                  <NavLink to="/student" className={({ isActive }) => isActive ? "is-active" : ""}>Courses</NavLink>

                  <div className="tm3-nav-dropdown" ref={exploreRef}>
                    <button type="button" onClick={() => { setExploreOpen((value) => !value); setEventsOpen(false); setLoginOpen(false); }} aria-expanded={exploreOpen} aria-controls="tm3-explore-menu">
                      Resources <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    {exploreOpen && (
                      <div className="tm3-mega-menu" id="tm3-explore-menu">
                        <Link to="/learning-videos" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><PlayCircle size={20} aria-hidden="true" /></span>
                          <span><strong>Learning Library</strong><small>Recorded lessons, demonstrations and explainers</small></span>
                        </Link>
                        <Link to="/exam-prep" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><FileQuestion size={20} aria-hidden="true" /></span>
                          <span><strong>Examination & CBT Simulator</strong><small>National model papers, randomized CBT testing & solutions</small></span>
                        </Link>
                        <Link to="/knowledge-hub" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><Compass size={20} aria-hidden="true" /></span>
                          <span><strong>Knowledge Hub</strong><small>Exam calendars, internships, study codes, handbooks & calculators</small></span>
                        </Link>
                        <Link to="/tma-shorts" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><Film size={20} aria-hidden="true" /></span>
                          <span><strong>TMA Shorts</strong><small>High-density engineering concept explainer reels</small></span>
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="tm3-nav-dropdown" ref={eventsRef}>
                    <button type="button" onClick={() => { setEventsOpen((value) => !value); setExploreOpen(false); setLoginOpen(false); }} aria-expanded={eventsOpen} aria-controls="tm3-events-menu">
                      Events <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    {eventsOpen && (
                      <div className="tm3-mega-menu tm3-mega-menu--compact" id="tm3-events-menu">
                        <Link to="/webinars" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><UsersRound size={20} aria-hidden="true" /></span>
                          <span><strong>Webinars</strong><small>Expert conversations and live knowledge briefings</small></span>
                        </Link>
                        <Link to="/workshops" onClick={closeMenus}>
                          <span className="tm3-menu-icon"><BriefcaseBusiness size={20} aria-hidden="true" /></span>
                          <span><strong>Workshops</strong><small>Practice-led, hands-on engineering sessions</small></span>
                        </Link>
                      </div>
                    )}
                  </div>
                </nav>
              </div>

              <div className="tm3-header-actions">
                {studentSession ? (
                  <Link to="/student-portal" className="tm3-header-portal-btn" title={`Signed in as ${studentSession.email}`}>
                    <GraduationCap size={16} aria-hidden="true" />
                    <span>My Learning</span>
                  </Link>
                ) : instructorSession ? (
                  <Link to="/instructor-portal" className="tm3-header-portal-btn" title={`Signed in as ${instructorSession.name}`}>
                    <UserRound size={16} aria-hidden="true" />
                    <span>Instructor Hub</span>
                  </Link>
                ) : (
                  <div className="tm3-nav-dropdown tm3-nav-dropdown--right" ref={loginRef}>
                    <button className="tm3-login-trigger" type="button" onClick={() => { setLoginOpen((value) => !value); setExploreOpen(false); setEventsOpen(false); }} aria-expanded={loginOpen} aria-controls="tm3-login-menu">
                      <LogIn size={16} aria-hidden="true" /> Sign in <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    {loginOpen && (
                      <div className="tm3-login-menu" id="tm3-login-menu">
                        <Link to="/student-login" onClick={closeMenus}><GraduationCap size={18} aria-hidden="true" /><span><strong>Learner</strong><small>My learning and classroom</small></span></Link>
                        <Link to="/instructor-login" onClick={closeMenus}><UserRound size={18} aria-hidden="true" /><span><strong>Instructor</strong><small>Courses, classes and learners</small></span></Link>
                        <Link to="/instructors" onClick={closeMenus}><UsersRound size={18} aria-hidden="true" /><span><strong>Faculty Directory</strong><small>Instructor profiles & affiliations</small></span></Link>
                        <Link to="/admin-login" onClick={closeMenus}><BookOpen size={18} aria-hidden="true" /><span><strong>Admin</strong><small>Academy operations</small></span></Link>
                      </div>
                    )}
                  </div>
                )}

                <button className="tm3-theme" type="button" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
                  {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button className="tm3-menu-button" type="button" onClick={() => setMobileOpen((value) => !value)} aria-expanded={mobileOpen} aria-controls="tm3-primary-navigation" aria-label={mobileOpen ? "Close menu" : "Open menu"}>
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </header>

          {/* Dedicated Mobile Navigation Drawer (Bulletproof Stacking & 100% Clickable) */}
          {mobileOpen && (
            <div className="tm3-mobile-drawer-portal" role="dialog" aria-modal="true" aria-label="Navigation menu">
              <div
                className="tm3-mobile-drawer-scrim"
                onClick={closeMenus}
                aria-label="Close navigation backdrop"
              />
              <aside className="tm3-mobile-drawer">
                <div className="tm3-mobile-drawer__header">
                  <Link to="/" className="tm3-brand" onClick={closeMenus}>
                    <img src={logo} alt="TerraMatrix Academy" />
                    <span>
                      <strong>TerraMatrix</strong>
                      <small>Academy</small>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="tm3-mobile-drawer__close"
                    onClick={closeMenus}
                    aria-label="Close menu"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="tm3-mobile-drawer__body">
                  {/* Account / Session status */}
                  {studentSession ? (
                    <div className="tm3-mobile-drawer__session">
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--tm3-green-100)", display: "grid", placeItems: "center", color: "var(--tm3-green-800)" }}>
                          <GraduationCap size={20} />
                        </div>
                        <div>
                          <strong style={{ fontSize: "0.9rem", display: "block", color: "var(--tm3-ink)" }}>
                            {studentSession.name || "Student"}
                          </strong>
                          <small style={{ fontSize: "0.75rem", color: "var(--tm3-text-soft)" }}>
                            {studentSession.email}
                          </small>
                        </div>
                      </div>
                      <Link
                        to="/student-portal"
                        className="tm3-button tm3-button--dark"
                        style={{ width: "100%", minHeight: 40, fontSize: "0.85rem" }}
                        onClick={closeMenus}
                      >
                        <GraduationCap size={16} /> Open Student Portal
                      </Link>
                    </div>
                  ) : instructorSession ? (
                    <div className="tm3-mobile-drawer__session">
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--tm3-green-100)", display: "grid", placeItems: "center", color: "var(--tm3-green-800)" }}>
                          <UserRound size={20} />
                        </div>
                        <div>
                          <strong style={{ fontSize: "0.9rem", display: "block", color: "var(--tm3-ink)" }}>
                            {instructorSession.name}
                          </strong>
                          <small style={{ fontSize: "0.75rem", color: "var(--tm3-text-soft)" }}>
                            Verified Instructor
                          </small>
                        </div>
                      </div>
                      <Link
                        to="/instructor-portal"
                        className="tm3-button tm3-button--dark"
                        style={{ width: "100%", minHeight: 40, fontSize: "0.85rem" }}
                        onClick={closeMenus}
                      >
                        <UserRound size={16} /> Open Instructor Hub
                      </Link>
                    </div>
                  ) : (
                    <div className="tm3-mobile-drawer__auth">
                      <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 800, color: "var(--tm3-text-soft)", display: "block", marginBottom: 10 }}>
                        Academy Portals & Access
                      </span>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <Link
                          to="/student-login"
                          className="tm3-button tm3-button--dark"
                          style={{ minHeight: 40, fontSize: "0.85rem", padding: "8px 12px" }}
                          onClick={closeMenus}
                        >
                          <GraduationCap size={16} /> Learner
                        </Link>
                        <Link
                          to="/instructor-login"
                          className="tm3-button tm3-button--outline"
                          style={{ minHeight: 40, fontSize: "0.85rem", padding: "8px 12px" }}
                          onClick={closeMenus}
                        >
                          <UserRound size={16} /> Instructor
                        </Link>
                      </div>
                      <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginTop: 10 }}>
                        <Link
                          to="/instructors"
                          style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)", textDecoration: "underline" }}
                          onClick={closeMenus}
                        >
                          Faculty Directory
                        </Link>
                        <Link
                          to="/admin-login"
                          style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)", textDecoration: "underline" }}
                          onClick={closeMenus}
                        >
                          Admin Operations
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Primary Navigation Links */}
                  <div className="tm3-mobile-drawer__nav">
                    <NavLink
                      end
                      to="/student"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Courses & Programmes</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    {/* Resources Accordion Group */}
                    <div className="tm3-mobile-drawer__group">
                      <button
                        type="button"
                        className="tm3-mobile-drawer__group-toggle"
                        onClick={() => setExploreOpen((v) => !v)}
                        aria-expanded={exploreOpen}
                      >
                        <span>Resources & Practice</span>
                        <ChevronDown size={17} style={{ transform: exploreOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} aria-hidden="true" />
                      </button>

                      {exploreOpen && (
                        <div className="tm3-mobile-drawer__sublinks">
                          <Link to="/learning-videos" className="tm3-mobile-drawer__sublink" onClick={closeMenus}>
                            <PlayCircle size={16} style={{ color: "var(--tm3-primary)" }} aria-hidden="true" />
                            <span><strong>Learning Library</strong></span>
                          </Link>
                          <Link to="/exam-prep" className="tm3-mobile-drawer__sublink" onClick={closeMenus}>
                            <FileQuestion size={16} style={{ color: "var(--tm3-primary)" }} aria-hidden="true" />
                            <span><strong>Examination & CBT Simulator</strong></span>
                          </Link>
                          <Link to="/knowledge-hub" className="tm3-mobile-drawer__sublink" onClick={closeMenus}>
                            <Compass size={16} style={{ color: "var(--tm3-primary)" }} aria-hidden="true" />
                            <span><strong>Knowledge Hub</strong></span>
                          </Link>
                          <Link to="/tma-shorts" className="tm3-mobile-drawer__sublink" onClick={closeMenus}>
                            <Film size={16} style={{ color: "var(--tm3-primary)" }} aria-hidden="true" />
                            <span><strong>TMA Shorts</strong></span>
                          </Link>
                        </div>
                      )}
                    </div>

                    <NavLink
                      to="/webinars"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Webinars</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    <NavLink
                      to="/workshops"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Workshops</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>
                  </div>

                  {/* Drawer Footer with Legal & Compliance */}
                  <div className="tm3-mobile-drawer__footer">
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: "0.78rem", color: "var(--tm3-text-soft)", marginBottom: 8 }}>
                      <Link to="/terms" onClick={closeMenus}>Terms of Service</Link>
                      <span>•</span>
                      <Link to="/privacy" onClick={closeMenus}>Privacy Policy</Link>
                      <span>•</span>
                      <Link to="/accessibility" onClick={closeMenus}>Accessibility</Link>
                      <span>•</span>
                      <Link to="/grievance" onClick={closeMenus}>Grievance</Link>
                    </div>
                    <small style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)", display: "block" }}>
                      © {new Date().getFullYear()} TerraMatrix Academy. All rights reserved.
                    </small>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </>
      )}

      {workspace && (
        <button className="tm3-workspace-theme" type="button" onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      )}

      {bootState === "warning" && !workspace && (
        <div className="tm3-system-warning">The shared catalogue is temporarily unavailable. Please refresh in a moment.</div>
      )}

      <div id="tm-main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/learning-videos" element={<LearningVideos />} />
          <Route path="/exam-prep" element={<ExamPractice />} />
          <Route path="/knowledge-hub" element={<KnowledgeHub />} />
          <Route path="/learner-hub" element={<KnowledgeHub />} />
          <Route path="/tma-shorts" element={<TmaShorts />} />
          <Route path="/webinars" element={<Webinars />} />
          <Route path="/workshops" element={<Workshops />} />
          <Route path="/courses/:courseId" element={<CourseDetail />} />
          <Route path="/instructors" element={<InstructorPage />} />
          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/student-portal" element={<StudentPortal />} />
          <Route path="/student-classroom/:courseId" element={<CourseClassroom />} />
          <Route path="/instructor-login" element={<InstructorLogin />} />
          <Route path="/instructor-portal" element={<InstructorPortal />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/accessibility" element={<AccessibilityStatement />} />
          <Route path="/grievance" element={<GrievancePortal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      {!workspace && (
        <footer className="tm3-footer">
          <div className="tm3-footer__main">
            <div className="tm3-footer__brand">
              <img src={logo} alt="" />
              <div><strong>TerraMatrix Academy</strong><span>Engineering intelligence for lifelong learning.</span></div>
            </div>
            <div>
              <h3>Explore</h3>
              <Link to="/student">Courses</Link>
              <Link to="/learning-videos">Learning library</Link>
              <Link to="/exam-prep">Examination & CBT Simulator</Link>
              <Link to="/knowledge-hub">Knowledge Hub</Link>
              <Link to="/tma-shorts">TMA Shorts</Link>
              <Link to="/webinars">Webinars</Link>
              <Link to="/workshops">Workshops</Link>
            </div>
            <div>
              <h3>Academy</h3>
              <Link to="/instructors">Instructors</Link><Link to="/student-login">Learner login</Link><Link to="/instructor-login">Instructor login</Link>
            </div>
            <div className="tm3-footer__statement">
              <h3>Built for applied learning</h3>
              <p>Connecting education, practice, research, innovation and professional growth in one engineering ecosystem.</p>
            </div>
          </div>
          <div className="tm3-footer__bottom">
            <span>
              © {new Date().getFullYear()} TerraMatrix Academy ·{" "}
              <Link to="/privacy" style={{ color: "inherit", textDecoration: "underline" }}>
                Privacy Notice (DPDP Act 2023)
              </Link>{" "}
              ·{" "}
              <Link to="/terms" style={{ color: "inherit", textDecoration: "underline" }}>
                Terms & Grievance
              </Link>{" "}
              ·{" "}
              <Link to="/accessibility" style={{ color: "inherit", textDecoration: "underline" }}>
                Accessibility
              </Link>{" "}
              ·{" "}
              <Link to="/grievance" style={{ color: "inherit", textDecoration: "underline" }}>
                Grievance & Copyright (India)
              </Link>
            </span>
            <span>Accessible · Responsive · Practice-led</span>
          </div>
        </footer>
      )}

      <ConsentBanner />
    </div>
  );
}

export default function App() {
  return <HashRouter><AppRoutes /></HashRouter>;
}
