import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, Mail, Phone, Sparkles, UserRound } from "lucide-react";
import logo from "../assets/terramatrix-logo.png";
import { IndiaComplianceFields } from "../components/IndiaComplianceFields";
import { PRIVACY_VERSION, TERMS_VERSION, validateIndiaCompliance, type AgeBracket } from "../lib/indiaCompliance";
import {
  notifySessionChange,
  registerOrVerifyFreeLearner,
  verifyStudentCredentials,
} from "../lib/appsScriptApi";

type EnrollmentStatus = "Enrolled" | "Course Completed" | "Certificate Issued";
type Enrollment = { id: number; courseId: number; courseTitle: string; name: string; email: string; phone: string; organisation: string; enrolledAt: string; status: EnrollmentStatus };
const activeStatuses: EnrollmentStatus[] = ["Enrolled", "Course Completed", "Certificate Issued"];

function validPhone(phone: string) {
  let clean = phone.replace(/[\s\-()]/g, "");
  if (clean.startsWith("+91")) clean = clean.slice(3); else if (clean.startsWith("91") && clean.length === 12) clean = clean.slice(2); else if (clean.startsWith("0") && clean.length === 11) clean = clean.slice(1);
  return /^[6-9]\d{9}$/.test(clean) ? clean : null;
}

export default function StudentLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialMode = new URLSearchParams(location.search).get("mode") === "free" ? "free" : "enrolled";
  const [authTab, setAuthTab] = useState<"enrolled" | "free">(initialMode);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [ageBracket, setAgeBracket] = useState<AgeBracket>("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("terramatrix_student_login") || sessionStorage.getItem("terramatrix_student_login");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.email) {
          navigate("/student-portal", { replace: true });
        }
      } catch {
        // ignore invalid json
      }
    }
  }, [navigate]);

  const loginEnrolled = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = validPhone(phone);
    if (!cleanEmail || !cleanPhone) { setError("Enter the registered email and a valid Indian mobile number."); return; }

    setChecking(true);
    try {
      const remoteMatches = await verifyStudentCredentials(cleanEmail, cleanPhone);
      if (remoteMatches && remoteMatches.length > 0) {
        const loginData = JSON.stringify({
          email: cleanEmail,
          phone: cleanPhone,
          name: String(remoteMatches[0].name || ""),
          tier: "enrolled",
        });
        localStorage.setItem("terramatrix_student_login", loginData);
        sessionStorage.setItem("terramatrix_student_login", loginData);
        notifySessionChange();
        navigate("/student-portal");
        return;
      }

      const enrollments: Enrollment[] = JSON.parse(localStorage.getItem("terramatrix_enrollments") || "[]");
      const matching = enrollments.filter((item) => item.email.toLowerCase() === cleanEmail && item.phone === cleanPhone && activeStatuses.includes(item.status));
      if (!matching.length) {
        setError("No active course enrolment was found. If you want free access to extended mock exams & Knowledge Hub, switch to the 'Free Learner Access' tab above.");
        return;
      }
      const loginData = JSON.stringify({
        email: cleanEmail,
        phone: cleanPhone,
        name: matching[0].name,
        tier: "enrolled",
      });
      localStorage.setItem("terramatrix_student_login", loginData);
      sessionStorage.setItem("terramatrix_student_login", loginData);
      notifySessionChange();
      navigate("/student-portal");
    } finally {
      setChecking(false);
    }
  };

  const loginFreeLearner = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = validPhone(phone);
    if (!fullName.trim()) { setError("Enter your full name to create your free learner account."); return; }
    if (!cleanEmail || !cleanEmail.includes("@") || !cleanPhone) {
      setError("Enter a valid email address and 10-digit Indian mobile number.");
      return;
    }
    const complianceError = validateIndiaCompliance(ageBracket, termsAccepted);
    if (complianceError) { setError(complianceError); return; }

    setChecking(true);
    try {
      const res = await registerOrVerifyFreeLearner({
        name: fullName.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        organisation: organisation.trim(),
        termsVersion: TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
      });
      const loginData = JSON.stringify({
        email: res.email,
        phone: res.phone,
        name: res.name,
        tier: "free_learner",
      });
      localStorage.setItem("terramatrix_student_login", loginData);
      sessionStorage.setItem("terramatrix_student_login", loginData);
      notifySessionChange();
      navigate(initialMode === "free" ? "/exam-prep" : "/student-portal");
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="tm3-auth-page">
      <section className="tm3-auth-shell">
        <div className="tm3-auth-story">
          <div>
            <img src={logo} alt="" />
            <h1>Your learning, organised around progress.</h1>
            <p>Access enrolled programmes, classrooms, extended full-length mock tests, Knowledge Studio tools and personal score transcripts from one workspace.</p>
          </div>
          <div className="tm3-auth-story__quote">Enrolled Classroom · Free Extended Mock Tests · Knowledge Studio · Attempt Analytics</div>
        </div>
        <div className="tm3-auth-form">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
            <button
              type="button"
              className={`tm3-button ${authTab === "free" ? "tm3-button--dark" : "tm3-button--outline"}`}
              style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.8rem" }}
              onClick={() => { setAuthTab("free"); setError(""); }}
            >
              <Sparkles size={14} aria-hidden="true" /> Free Learner Access
            </button>
            <button
              type="button"
              className={`tm3-button ${authTab === "enrolled" ? "tm3-button--dark" : "tm3-button--outline"}`}
              style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.8rem" }}
              onClick={() => { setAuthTab("enrolled"); setError(""); }}
            >
              <GraduationCap size={14} aria-hidden="true" /> Enrolled Course Sign In
            </button>
          </div>

          <div className="tm3-eyebrow tm3-eyebrow--gold">
            {authTab === "free" ? "100% Free Learner Account" : "Enrolled Learner Access"}
          </div>
          <h2>
            {authTab === "free" ? "Unlock full-length mocks & saved attempts" : "Continue your learning journey"}
          </h2>
          <p>
            {authTab === "free"
              ? "Register free with your email to unlock 50-question comprehensive mock papers, Topic Studio packs and personal score history."
              : "Use the email and mobile number registered with your course enrolment."}
          </p>

          {authTab === "free" && (
            <label className="tm3-field">
              Full name
              <span style={{ position: "relative" }}>
                <UserRound size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" />
                <input
                  value={fullName}
                  onChange={(e) => { setFullName(e.target.value); setError(""); }}
                  style={{ paddingLeft: 43 }}
                  placeholder="Your full name"
                />
              </span>
            </label>
          )}

          <label className="tm3-field">
            {authTab === "free" ? "Email address" : "Registered email"}
            <span style={{ position: "relative" }}>
              <Mail size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" />
              <input
                type="email"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(""); }}
                style={{ paddingLeft: 43 }}
                placeholder="name@example.com"
              />
            </span>
          </label>

          <label className="tm3-field">
            {authTab === "free" ? "Mobile number (10 digits)" : "Registered phone"}
            <span style={{ position: "relative" }}>
              <Phone size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" />
              <input
                value={phone}
                onChange={(event) => { setPhone(event.target.value); setError(""); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !checking) {
                    void (authTab === "free" ? loginFreeLearner() : loginEnrolled());
                  }
                }}
                style={{ paddingLeft: 43 }}
                placeholder="10-digit mobile number"
              />
            </span>
          </label>

          {authTab === "free" && (
            <>
              <label className="tm3-field">
                College / Institution (optional)
                <input
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  placeholder="Institute or organisation"
                />
              </label>
              <IndiaComplianceFields
                idPrefix="free-learner-signup"
                ageBracket={ageBracket}
                onAgeChange={setAgeBracket}
                termsAccepted={termsAccepted}
                onTermsChange={setTermsAccepted}
              />
            </>
          )}

          {error && <div className="tm3-error" role="alert" style={{ padding: 12, borderRadius: 12, background: "var(--tm3-danger-soft)" }}>{error}</div>}

          <button
            className="tm3-button tm3-button--dark"
            type="button"
            onClick={() => void (authTab === "free" ? loginFreeLearner() : loginEnrolled())}
            disabled={checking}
          >
            {authTab === "free" ? <Sparkles size={18} aria-hidden="true" /> : <GraduationCap size={18} aria-hidden="true" />}
            {checking ? "Checking access…" : authTab === "free" ? "Unlock Free Learner Account" : "Open My Learning"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>

          <div className="tm3-auth-note">
            {authTab === "free"
              ? "Free learners get full access to extended CBT mock exams, Knowledge Hub Studio & personal score history."
              : "Course classroom access becomes active after the academy confirms payment and enrolment."}
          </div>
        </div>
      </section>
    </main>
  );
}
