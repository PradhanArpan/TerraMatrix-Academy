import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail, Phone, UserRound } from "lucide-react";
import logo from "../assets/terramatrix-logo.png";
import { loadInstructors } from "../lib/catalogData";
import { notifySessionChange, verifyInstructorCredentials } from "../lib/appsScriptApi";

function validPhone(phone: string) {
  let clean = phone.replace(/[\s\-()]/g, "");
  if (clean.startsWith("+91")) clean = clean.slice(3); else if (clean.startsWith("91") && clean.length === 12) clean = clean.slice(2); else if (clean.startsWith("0") && clean.length === 11) clean = clean.slice(1);
  return /^[6-9]\d{9}$/.test(clean) ? clean : null;
}

export default function InstructorLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("terramatrix_instructor_login") || sessionStorage.getItem("terramatrix_instructor_login");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.name) {
          navigate("/instructor-portal", { replace: true });
        }
      } catch {
        // ignore invalid json
      }
    }
  }, [navigate]);

  const login = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = validPhone(phone);
    if (!cleanEmail || !cleanPhone) {
      setError("Please enter your registered instructor email and a valid 10-digit mobile number.");
      return;
    }

    setChecking(true);
    try {
      const remoteCheck = await verifyInstructorCredentials(cleanEmail, cleanPhone);
      if (remoteCheck?.found) {
        if (remoteCheck.moderationStatus && remoteCheck.moderationStatus !== "Approved") {
          setError("Your instructor profile is currently pending administrator approval. Portal access will be activated once approved by the administrator.");
          return;
        }
        if (remoteCheck.status === "Inactive") {
          setError("Your instructor account is currently deactivated or suspended. Please contact the administrator.");
          return;
        }
        const data = JSON.stringify({ id: remoteCheck.id, email: cleanEmail, phone: cleanPhone, name: remoteCheck.name });
        localStorage.setItem("terramatrix_instructor_login", data);
        sessionStorage.setItem("terramatrix_instructor_login", data);
        notifySessionChange();
        navigate("/instructor-portal");
        return;
      }

      const allInstructors = loadInstructors(true);
      const instructor = allInstructors.find(
        (item) => item.email.trim().toLowerCase() === cleanEmail && validPhone(item.phone) === cleanPhone
      );
      if (!instructor) {
        setError("No matching instructor profile was found for this email and mobile number. Please check your credentials or contact the administrator.");
        return;
      }
      if (instructor.moderationStatus && instructor.moderationStatus !== "Approved") {
        setError("Your instructor profile is currently pending administrator approval. Portal access will be activated once approved by the administrator.");
        return;
      }
      if (instructor.status === "Inactive") {
        setError("Your instructor account is currently deactivated or suspended. Please contact the administrator.");
        return;
      }
      const data = JSON.stringify({ id: instructor.id, email: cleanEmail, phone: cleanPhone, name: instructor.name });
      localStorage.setItem("terramatrix_instructor_login", data);
      sessionStorage.setItem("terramatrix_instructor_login", data);
      notifySessionChange();
      navigate("/instructor-portal");
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="tm3-auth-page">
      <section className="tm3-auth-shell">
        <div className="tm3-auth-story">
          <div><img src={logo} alt="" /><h1>Teach, guide and manage learning with confidence.</h1><p>Access assigned courses, class schedules, announcements, resources, learners, submissions and analytics.</p></div>
          <div className="tm3-auth-story__quote">Course workspace · Classroom stream · People · Grades · Learning analytics</div>
        </div>
        <div className="tm3-auth-form">
          <div className="tm3-eyebrow tm3-eyebrow--gold">Instructor access</div>
          <h2>Open your teaching workspace</h2>
          <p>Use the email and mobile number stored in your instructor profile.</p>
          <label className="tm3-field">Instructor email<span style={{ position: "relative" }}><Mail size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" /><input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} style={{ paddingLeft: 43 }} placeholder="instructor@terramatrix.in" /></span></label>
          <label className="tm3-field">Instructor phone<span style={{ position: "relative" }}><Phone size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" /><input value={phone} onChange={(event) => { setPhone(event.target.value); setError(""); }} onKeyDown={(event) => { if (event.key === "Enter" && !checking) void login(); }} style={{ paddingLeft: 43 }} placeholder="10-digit mobile number" /></span></label>
          {error && <div className="tm3-error" role="alert" style={{ padding: 12, borderRadius: 12, background: "var(--tm3-danger-soft)" }}>{error}</div>}
          <button className="tm3-button tm3-button--dark" type="button" onClick={() => void login()} disabled={checking}><UserRound size={18} aria-hidden="true" /> {checking ? "Verifying profile…" : "Open Instructor Workspace"} <ArrowRight size={17} aria-hidden="true" /></button>
          <div className="tm3-auth-note">Instructor access is limited to approved courses linked to the instructor profile.</div>
        </div>
      </section>
    </main>
  );
}
