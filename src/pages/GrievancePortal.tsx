import { useState } from "react";
import { ArrowLeft, CheckCircle2, Mail, MapPin, Scale, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { InlineNotice } from "../components/Ui";
import { submitGrievanceNotice } from "../lib/appsScriptApi";
import { LEGAL_PROFILE } from "../lib/legalConfig";

type NoticeCategory =
  | "copyright_takedown"
  | "counter_notice"
  | "dpdp_privacy"
  | "accessibility"
  | "academic_grievance";

export default function GrievancePortal() {
  const [category, setCategory] = useState<NoticeCategory>("copyright_takedown");
  const [complainantName, setComplainantName] = useState("");
  const [complainantEmail, setComplainantEmail] = useState("");
  const [copyrightOwner, setCopyrightOwner] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [workDescription, setWorkDescription] = useState("");
  const [digitalSignature, setDigitalSignature] = useState("");
  const [goodFaith, setGoodFaith] = useState(false);
  const [accuracy, setAccuracy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receiptNumber, setReceiptNumber] = useState("");

  const submitNotice = async () => {
    setError("");
    if (!complainantName.trim()) {
      setError("Please enter your full legal name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(complainantEmail.trim())) {
      setError("Please enter a valid contact email address.");
      return;
    }
    if (!workDescription.trim()) {
      setError("Please describe the copyrighted work, personal data request, or grievance details.");
      return;
    }
    if (!digitalSignature.trim()) {
      setError("Please enter your full legal name as a digital signature.");
      return;
    }
    if (!goodFaith || !accuracy) {
      setError("Please confirm both statutory good-faith and accuracy declarations.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitGrievanceNotice({
        category,
        complainantName,
        complainantEmail,
        copyrightOwner,
        contentUrl,
        workDescription,
        digitalSignature,
      });
      setReceiptNumber(res.noticeNumber);
      setComplainantName("");
      setComplainantEmail("");
      setCopyrightOwner("");
      setContentUrl("");
      setWorkDescription("");
      setDigitalSignature("");
      setGoodFaith(false);
      setAccuracy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record notice.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tm3-legal-container">
      <Link to="/" className="tm3-auth-back">
        <ArrowLeft size={16} aria-hidden="true" /> Return to Academy
      </Link>

      <header className="tm3-legal-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--tm3-primary-ink)" }}>
          <Scale size={28} aria-hidden="true" />
          <span style={{ fontWeight: 800, textTransform: "uppercase", fontSize: 12, letterSpacing: "0.08em" }}>
            IT Rules 2021 · Copyright Act 1957 · DPDP Act 2023
          </span>
        </div>
        <h1>Copyright Takedown & Grievance Redressal Portal (India)</h1>
        <div className="tm3-legal-meta">
          <span>Jurisdiction: Republic of India</span>
          <span>Acknowledgement: Within 24 Hours</span>
          <span>Resolution Window: 15–30 Days</span>
        </div>
      </header>

      <div className="tm3-legal-body">
        <div className="tm3-legal-highlight">
          <p><strong>{LEGAL_PROFILE.grievanceOfficerName}:</strong></p>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
            <Mail size={16} aria-hidden="true" /> <strong>Email:</strong> <code>{LEGAL_PROFILE.grievanceEmail}</code> (cc <code>{LEGAL_PROFILE.complianceEmail}</code>)
          </p>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
            <MapPin size={16} aria-hidden="true" /> <strong>Office:</strong> {LEGAL_PROFILE.registeredOfficeAddress}
          </p>
        </div>

        <h2>1. Scope of Takedown & Grievance Intake</h2>
        <p>
          In accordance with the <strong>Indian Copyright Act, 1957</strong> (including Rule 75 takedown procedures), the{" "}
          <strong>Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021</strong>, and the{" "}
          <strong>Digital Personal Data Protection Act, 2023</strong>, rights holders, learners, and institutions may submit:
        </p>
        <ul>
          <li>Copyright infringement / unauthorized course material takedown notices and counter-responses.</li>
          <li>DPDP Act 2023 data access, correction, erasure, or parental consent withdrawal requests.</li>
          <li>Accessibility barrier escalation or academic/instructor moderation appeals.</li>
        </ul>

        <h2>2. Submit a Statutory Notice or Grievance</h2>
        {receiptNumber && (
          <div className="tm3-legal-highlight" role="status">
            <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
              <CheckCircle2 size={18} color="var(--tm3-primary-ink)" aria-hidden="true" />
              <strong>Notice Logged — Reference {receiptNumber}</strong>
            </p>
            <p style={{ margin: "6px 0 0", fontSize: "0.9rem" }}>
              Your submission has been recorded. Our Grievance Officer acknowledges formal notices within 24 hours.
            </p>
          </div>
        )}

        <InlineNotice message={error} tone="error" onDismiss={() => setError("")} />

        <div className="tm3-form" style={{ background: "var(--tm3-surface)", padding: 22, borderRadius: 16, border: "1px solid var(--tm3-border)" }}>
          <div className="tm3-form-grid">
            <label className="tm3-field" htmlFor="grv-category">
              Notice category
              <select
                id="grv-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
              >
                <option value="copyright_takedown">Copyright Takedown Notice (Indian Copyright Act 1957)</option>
                <option value="counter_notice">Copyright Counter-Notice / Restoration Request</option>
                <option value="dpdp_privacy">DPDP Act 2023 Privacy / Erasure Request</option>
                <option value="accessibility">Accessibility Barrier Escalation</option>
                <option value="academic_grievance">Academic / Moderation Grievance</option>
              </select>
            </label>
            <label className="tm3-field" htmlFor="grv-name">
              Full legal name
              <input
                id="grv-name"
                value={complainantName}
                onChange={(e) => setComplainantName(e.target.value)}
                placeholder="Complainant or authorised representative"
              />
            </label>
            <label className="tm3-field" htmlFor="grv-email">
              Contact email
              <input
                id="grv-email"
                type="email"
                value={complainantEmail}
                onChange={(e) => setComplainantEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </label>
            <label className="tm3-field" htmlFor="grv-owner">
              Rights holder / Organisation (optional)
              <input
                id="grv-owner"
                value={copyrightOwner}
                onChange={(e) => setCopyrightOwner(e.target.value)}
                placeholder="Institution, publisher or copyright owner"
              />
            </label>
          </div>

          <label className="tm3-field" htmlFor="grv-url">
            Affected TerraMatrix URL or item ID (if applicable)
            <input
              id="grv-url"
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
              placeholder="e.g. https://terra-matrix-academy.vercel.app/#/courses/1"
            />
          </label>

          <label className="tm3-field" htmlFor="grv-desc">
            Detailed description & evidence
            <textarea
              id="grv-desc"
              rows={4}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder="Identify the original work, infringing excerpt or specific DPDP/grievance request…"
            />
          </label>

          <label className="tm3-field" htmlFor="grv-sig">
            Digital signature (type your full legal name)
            <input
              id="grv-sig"
              value={digitalSignature}
              onChange={(e) => setDigitalSignature(e.target.value)}
              placeholder="Type full legal name"
            />
          </label>

          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: "0.86rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={goodFaith}
              onChange={(e) => setGoodFaith(e.target.checked)}
              style={{ width: 18, height: 18, minHeight: 18, marginTop: 2, flexShrink: 0 }}
            />
            <span>I have a good-faith belief that the disputed use or processing described above is unauthorized or requires remediation.</span>
          </label>

          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: "0.86rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={accuracy}
              onChange={(e) => setAccuracy(e.target.checked)}
              style={{ width: 18, height: 18, minHeight: 18, marginTop: 2, flexShrink: 0 }}
            />
            <span>I declare that the information provided in this notice is accurate and that I am the rights holder, data principal, or an authorized representative.</span>
          </label>

          <button
            type="button"
            className="tm3-button tm3-button--dark"
            disabled={submitting}
            onClick={() => void submitNotice()}
          >
            <ShieldCheck size={17} aria-hidden="true" />
            {submitting ? "Logging notice…" : "Submit Statutory Notice"}
          </button>
        </div>
      </div>
    </div>
  );
}
