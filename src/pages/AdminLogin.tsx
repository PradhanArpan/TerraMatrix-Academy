import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import logo from "../assets/terramatrix-logo.png";
import { ADMIN_SESSION_KEY, createAdminSession, getAdminToken, notifySessionChange } from "../lib/appsScriptApi";
import { isSupabaseConfigured } from "../lib/supabaseClient";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { if (getAdminToken()) navigate("/admin"); }, [navigate]);

  const login = async () => {
    if (!password.trim()) { setError("Please enter the admin password."); return; }
    setError(""); setSubmitting(true);
    try {
      const session = await createAdminSession(password, email);
      sessionStorage.setItem(ADMIN_SESSION_KEY, session.token);
      localStorage.setItem(ADMIN_SESSION_KEY, session.token);
      sessionStorage.setItem("terramatrix_admin_login", "yes");
      localStorage.setItem("terramatrix_admin_login", "yes");
      notifySessionChange();
      navigate("/admin");
    } catch (serverError) {
      setError(serverError instanceof Error ? serverError.message : "Unable to verify the credentials.");
    } finally { setSubmitting(false); }
  };

  return (
    <main className="tm3-auth-page">
      <section className="tm3-auth-shell">
        <div className="tm3-auth-story">
          <div><img src={logo} alt="" /><h1>Academy operations, with clarity.</h1><p>Manage programmes, instructors, registrations, enrolments and learning operations from one shared workspace.</p></div>
          <div className="tm3-auth-story__quote">Supabase Auth & RLS · Cloud Storage · Role-controlled administration</div>
        </div>
        <div className="tm3-auth-form">
          <Link to="/" className="tm3-auth-back"><ArrowLeft size={16} aria-hidden="true" /> Back to Academy</Link>
          <div className="tm3-eyebrow tm3-eyebrow--gold">Administrator access</div>
          <h2>Open the admin workspace</h2>
          <p>
            {isSupabaseConfigured()
              ? "Sign in with your Supabase administrator email and password for live cloud writes, or leave email blank for local preview mode."
              : "Enter the administrator access password."}
          </p>
          {isSupabaseConfigured() && (
            <label className="tm3-field">Admin email (optional for local preview)
              <span style={{ position: "relative", display: "block" }}>
                <Mail size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setError(""); }}
                  style={{ paddingLeft: 43 }}
                  placeholder="admin@terramatrix.in"
                />
              </span>
            </label>
          )}
          <label className="tm3-field">Admin password
            <span style={{ position: "relative", display: "block" }}><KeyRound size={18} style={{ position: "absolute", left: 14, top: 15, color: "var(--tm3-subtle)" }} aria-hidden="true" /><input type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} onKeyDown={(event) => { if (event.key === "Enter" && !submitting) void login(); }} style={{ paddingLeft: 43 }} placeholder="Enter password" /></span>
          </label>
          {error && <div className="tm3-error" role="alert" style={{ padding: 12, borderRadius: 12, background: "var(--tm3-danger-soft)" }}>{error}</div>}
          <button className="tm3-button tm3-button--dark" type="button" onClick={() => void login()} disabled={submitting}><ShieldCheck size={18} aria-hidden="true" /> {submitting ? "Verifying…" : "Enter workspace"}<ArrowRight size={17} aria-hidden="true" /></button>
          <div className="tm3-auth-note"><strong>Protected session.</strong> Cloud mode uses authenticated Supabase JWT + RLS policies; local preview mode stays inside browser storage.</div>
        </div>
      </section>
    </main>
  );
}
