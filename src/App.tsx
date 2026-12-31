import { useEffect, useRef, useState } from "react";
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Film,
  GraduationCap,
  LogIn,
  Menu,
  Moon,
  PlayCircle,
  Sun,
  UserRound,
  X,
  Zap,
} from "lucide-react";

import Home from "./pages/Home";
import StudentDashboard from "./pages/StudentDashboard";
import LearningVideos from "./pages/LearningVideos";
import ExamPractice from "./pages/ExamPractice";
import KnowledgeHub from "./pages/KnowledgeHub";
import TmaShorts from "./pages/TmaShorts";
import EventsHub from "./pages/EventsHub";
import Webinars from "./pages/Webinars";
import Workshops from "./pages/Workshops";
import { LAUNCH_FLAGS } from "./lib/launchConfig";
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
import { ReviewNotesOverlay } from "./components/ReviewNotesOverlay";
import { REVIEW_MODE_KEY } from "./lib/reviewNotesStore";
import logo from "./assets/terramatrix-logo.png";
import { cachePublicBootstrap, clearAdminSession, getAdminSessionEmail, getAdminSessionMode, getAdminToken, hasAppsScriptRuntime, loadPublicBootstrap, notifySessionChange } from "./lib/appsScriptApi";
import "./styles/design-system.css";
import "./styles/mobile.css";

type ThemeMode = "light" | "dark";

const workspaceRoutes = ["/student-portal", "/student-classroom", "/instructor-portal", "/admin"];

function isWorkspacePath(pathname: string) {
  return workspaceRoutes.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function PhaseTwoHoldCard({ title, description }: { title: string; description: string }) {
  return (
    <main className="tm3-shell" style={{ paddingBlock: "64px 80px", maxWidth: 720 }}>
      <article className="tm3-panel" style={{ padding: 32, display: "grid", gap: 14 }}>
        <div className="tm3-eyebrow tm3-eyebrow--gold">Phase 2 Rollout</div>
        <h1 style={{ margin: 0 }}>{title}</h1>
        <p style={{ margin: 0, color: "var(--tm3-text-soft)", lineHeight: 1.6 }}>{description}</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
          <Link to="/student" className="tm3-button tm3-button--dark">Browse Courses</Link>
          <Link to="/events" className="tm3-button tm3-button--outline">Events & Fellowships</Link>
          <Link to="/exam-prep" className="tm3-button tm3-button--outline">Exam & Interview Prep</Link>
          <Link to="/knowledge-hub" className="tm3-button tm3-button--outline">Knowledge Hub</Link>
        </div>
      </article>
    </main>
  );
}

function AppRoutes() {
  const location = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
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
  const loginRef = useRef<HTMLDivElement | null>(null);
  const [studentSession, setStudentSession] = useState<{ email: string; name?: string } | null>(null);
  const [instructorSession, setInstructorSession] = useState<{ name: string } | null>(null);
  const [adminSession, setAdminSession] = useState<{ email: string; mode: "cloud" | "local" } | null>(null);
  const [reviewMode, setReviewMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(REVIEW_MODE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [desktopPreview, setDesktopPreview] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(location.search);
    const rootParams = new URLSearchParams(window.location.search);
    const flag = hashParams.get("review") || rootParams.get("review");
    if (flag === "1" || flag === "true") {
      try {
        localStorage.setItem(REVIEW_MODE_KEY, "1");
      } catch {
        // ignore storage errors
      }
      setReviewMode(true);
    } else if (flag === "0" || flag === "false") {
      try {
        localStorage.removeItem(REVIEW_MODE_KEY);
      } catch {
        // ignore storage errors
      }
      setReviewMode(false);
    }
  }, [location.search]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return;
    if (desktopPreview) {
      const screenW = window.screen?.width || 390;
      const scale = Math.max(0.25, Math.min(1, screenW / 1280)).toFixed(2);
      meta.setAttribute("content", `width=1280, initial-scale=${scale}`);
    } else {
      meta.setAttribute("content", "width=device-width, initial-scale=1.0");
    }
  }, [desktopPreview]);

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

      const adminToken = getAdminToken();
      if (adminToken) {
        setAdminSession({
          email: getAdminSessionEmail() || "Administrator",
          mode: getAdminSessionMode(),
        });
      } else {
        setAdminSession(null);
      }
    };

    checkSession();
    window.addEventListener("storage", checkSession);
    window.addEventListener("terramatrix-session-change", checkSession);
    return () => {
      window.removeEventListener("storage", checkSession);
      window.removeEventListener("terramatrix-session-change", checkSession);
    };
  }, [location.pathname]);

  const signOutCurrentRole = () => {
    if (adminSession) {
      clearAdminSession();
    }
    if (instructorSession) {
      localStorage.removeItem("terramatrix_instructor_login");
      sessionStorage.removeItem("terramatrix_instructor_login");
    }
    if (studentSession) {
      localStorage.removeItem("terramatrix_student_login");
      sessionStorage.removeItem("terramatrix_student_login");
    }
    notifySessionChange();
    closeMenus();
  };

  const closeMenus = () => {
    setLoginOpen(false);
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
          <strong>Preparing your learning & research platform</strong>
          <div className="tm3-loader"><i /></div>
        </div>
      </div>
    );
  }

  const workspace = isWorkspacePath(location.pathname);
  const effectiveCompactUi = desktopPreview ? false : compactUi;

  return (
    <div className={`tm3-app ${workspace ? "tm3-app--workspace" : ""} ${effectiveCompactUi ? "tm3-app--compact" : ""}`}>
      <a className="tm3-skip" href="#tm-main-content">Skip to main content</a>

      {!workspace && (
        <>
          <div className="tm3-topline">
            <span>Applied Sciences & Technical Intelligence</span>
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
                  <NavLink to="/events" className={({ isActive }) => isActive ? "is-active" : ""}>Opportunities & Events</NavLink>
                  <NavLink to="/exam-prep" className={({ isActive }) => isActive ? "is-active" : ""}>Exam & Interview Prep</NavLink>
                  <NavLink to="/knowledge-hub" className={({ isActive }) => isActive ? "is-active" : ""}>Knowledge Hub</NavLink>
                  {LAUNCH_FLAGS.showLearningLibraryPublic && (
                    <NavLink to="/learning-videos" className={({ isActive }) => isActive ? "is-active" : ""}>Learning Library</NavLink>
                  )}
                  {LAUNCH_FLAGS.showTmaShortsPublic && (
                    <NavLink to="/tma-shorts" className={({ isActive }) => isActive ? "is-active" : ""}>TMA Shorts</NavLink>
                  )}
                </nav>
              </div>

              <div className="tm3-header-actions">
                {adminSession ? (
                  <Link to="/admin" className="tm3-header-portal-btn" title={`Signed in as Admin (${adminSession.email})`}>
                    <BookOpen size={16} aria-hidden="true" />
                    <span>Admin Studio</span>
                  </Link>
                ) : studentSession ? (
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
                    <button className="tm3-login-trigger" type="button" onClick={() => setLoginOpen((value) => !value)} aria-expanded={loginOpen} aria-controls="tm3-login-menu">
                      <LogIn size={16} aria-hidden="true" /> Sign in <ChevronDown size={15} aria-hidden="true" />
                    </button>
                    {loginOpen && (
                      <div className="tm3-login-menu" id="tm3-login-menu">
                        <Link to="/student-login" onClick={closeMenus}><GraduationCap size={18} aria-hidden="true" /><span><strong>Learner</strong><small>My learning and classroom</small></span></Link>
                        <Link to="/instructor-login" onClick={closeMenus}><UserRound size={18} aria-hidden="true" /><span><strong>Instructor</strong><small>Courses, classes and learners</small></span></Link>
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
                  {adminSession ? (
                    <div className="tm3-mobile-drawer__session">
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--tm3-green-100)", display: "grid", placeItems: "center", color: "var(--tm3-green-800)" }}>
                          <BookOpen size={20} />
                        </div>
                        <div>
                          <strong style={{ fontSize: "0.9rem", display: "block", color: "var(--tm3-ink)" }}>
                            Administrator
                          </strong>
                          <small style={{ fontSize: "0.75rem", color: "var(--tm3-text-soft)" }}>
                            {adminSession.email} ({adminSession.mode === "cloud" ? "Cloud" : "Local"})
                          </small>
                        </div>
                      </div>
                      <div style={{ display: "grid", gap: 8 }}>
                        <Link
                          to="/admin"
                          className="tm3-button tm3-button--dark"
                          style={{ width: "100%", minHeight: 40, fontSize: "0.85rem" }}
                          onClick={closeMenus}
                        >
                          <BookOpen size={16} /> Open Admin Studio
                        </Link>
                        <button
                          type="button"
                          className="tm3-button tm3-button--outline"
                          style={{ width: "100%", minHeight: 36, fontSize: "0.8rem" }}
                          onClick={signOutCurrentRole}
                        >
                          Sign out
                        </button>
                      </div>
                    </div>
                  ) : studentSession ? (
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
                      <div style={{ display: "grid", gap: 8 }}>
                        <Link
                          to="/student-portal"
                          className="tm3-button tm3-button--dark"
                          style={{ width: "100%", minHeight: 40, fontSize: "0.85rem" }}
                          onClick={closeMenus}
                        >
                          <GraduationCap size={16} /> Open Student Portal
                        </Link>
                        <button
                          type="button"
                          className="tm3-button tm3-button--outline"
                          style={{ width: "100%", minHeight: 36, fontSize: "0.8rem" }}
                          onClick={signOutCurrentRole}
                        >
                          Sign out
                        </button>
                      </div>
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
                      <div style={{ display: "grid", gap: 8 }}>
                        <Link
                          to="/instructor-portal"
                          className="tm3-button tm3-button--dark"
                          style={{ width: "100%", minHeight: 40, fontSize: "0.85rem" }}
                          onClick={closeMenus}
                        >
                          <UserRound size={16} /> Open Instructor Hub
                        </Link>
                        <button
                          type="button"
                          className="tm3-button tm3-button--outline"
                          style={{ width: "100%", minHeight: 36, fontSize: "0.8rem" }}
                          onClick={signOutCurrentRole}
                        >
                          Sign out
                        </button>
                      </div>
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
                      <span>Courses</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    <NavLink
                      to="/events"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Opportunities & Events</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    <NavLink
                      to="/exam-prep"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Exam & Interview Prep</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    <NavLink
                      to="/knowledge-hub"
                      className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                      onClick={closeMenus}
                    >
                      <span>Knowledge Hub</span>
                      <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                    </NavLink>

                    {LAUNCH_FLAGS.showLearningLibraryPublic && (
                      <NavLink
                        to="/learning-videos"
                        className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                        onClick={closeMenus}
                      >
                        <span><PlayCircle size={15} style={{ verticalAlign: -2, marginRight: 6 }} />Learning Library</span>
                        <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                      </NavLink>
                    )}

                    {LAUNCH_FLAGS.showTmaShortsPublic && (
                      <NavLink
                        to="/tma-shorts"
                        className={({ isActive }) => `tm3-mobile-drawer__link ${isActive ? "is-active" : ""}`}
                        onClick={closeMenus}
                      >
                        <span><Film size={15} style={{ verticalAlign: -2, marginRight: 6 }} />TMA Shorts</span>
                        <ArrowUpRight size={15} style={{ opacity: 0.5 }} aria-hidden="true" />
                      </NavLink>
                    )}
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
          <Route path="/events" element={<EventsHub />} />
          <Route
            path="/learning-videos"
            element={
              LAUNCH_FLAGS.showLearningLibraryPublic ? (
                <LearningVideos />
              ) : (
                <PhaseTwoHoldCard
                  title="Learning Library — Coming in Phase 2"
                  description="Curated video modules and creator explainers are being reviewed by TerraMatrix Academy and will open in Phase 2. Explore our live courses, CBT & interview prep, and Knowledge Hub in the meantime."
                />
              )
            }
          />
          <Route path="/exam-prep" element={<ExamPractice />} />
          <Route path="/knowledge-hub" element={<KnowledgeHub />} />
          <Route path="/knowledge" element={<Navigate to="/knowledge-hub" replace />} />
          <Route path="/learner-hub" element={<KnowledgeHub />} />
          <Route
            path="/tma-shorts"
            element={
              LAUNCH_FLAGS.showTmaShortsPublic ? (
                <TmaShorts />
              ) : (
                <PhaseTwoHoldCard
                  title="TMA Shorts — Coming in Phase 2"
                  description="TMA Shorts engineering concept reels are scheduled for Phase 2 release. Use Exam & Interview Prep, Knowledge Hub, or live Events & Courses today."
                />
              )
            }
          />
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
              <div><strong>TerraMatrix Academy</strong><span>Applied learning intelligence across technical and scientific disciplines.</span></div>
            </div>
            <div>
              <h3>Explore</h3>
              <Link to="/student">Courses</Link>
              <Link to="/events">Opportunities & Events</Link>
              <Link to="/exam-prep">Exam & Interview Prep</Link>
              <Link to="/knowledge-hub">Knowledge Hub</Link>
              {LAUNCH_FLAGS.showLearningLibraryPublic && <Link to="/learning-videos">Learning library</Link>}
              {LAUNCH_FLAGS.showTmaShortsPublic && <Link to="/tma-shorts">TMA Shorts</Link>}
            </div>
            <div>
              <h3>Academy</h3>
              <Link to="/instructors">Instructors</Link><Link to="/student-login">Learner login</Link><Link to="/instructor-login">Instructor login</Link>
            </div>
            <div className="tm3-footer__statement">
              <h3>Built for applied learning</h3>
              <p>Connecting structured courses, practice labs, competitive exam preparation, open research calls and verified certification.</p>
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
      {(adminSession !== null || reviewMode) && (
        <ReviewNotesOverlay
          theme={theme}
          onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          desktopPreview={desktopPreview}
          onToggleDesktopPreview={() => setDesktopPreview((prev) => !prev)}
          onHideReviewMode={() => {
            setReviewMode(false);
            setDesktopPreview(false);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return <HashRouter><AppRoutes /></HashRouter>;
}
