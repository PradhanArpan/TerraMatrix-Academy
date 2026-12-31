import { Accessibility, ArrowLeft, CheckCircle2, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { LEGAL_PROFILE } from "../lib/legalConfig";

export default function AccessibilityStatement() {
  return (
    <div className="tm3-legal-container">
      <Link to="/" className="tm3-auth-back">
        <ArrowLeft size={16} aria-hidden="true" /> Return to Academy
      </Link>

      <header className="tm3-legal-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--tm3-primary-ink)" }}>
          <Accessibility size={28} aria-hidden="true" />
          <span style={{ fontWeight: 800, textTransform: "uppercase", fontSize: 12, letterSpacing: "0.08em" }}>
            Accessibility Conformance & Support
          </span>
        </div>
        <h1>Accessibility Statement</h1>
        <div className="tm3-legal-meta">
          <span>Target Standard: WCAG 2.1 Level AA & IS 17802</span>
          <span>Last Reviewed: October 2026</span>
          <span>Contact: {LEGAL_PROFILE.grievanceEmail}</span>
        </div>
      </header>

      <div className="tm3-legal-body">
        <div className="tm3-legal-highlight">
          <strong>Our Commitment:</strong> TerraMatrix Academy is committed to ensuring digital accessibility for
          learners, instructors, and engineering professionals of all abilities. We continually improve the user
          experience and apply WCAG 2.1 Level AA standards across our courses, portals, and interactive learning modules.
        </div>

        <h2>1. Accessibility Measures & Standards</h2>
        <p>
          Rather than relying on third-party overlay widgets, accessibility is engineered directly into the platform:
        </p>
        <div style={{ display: "grid", gap: 12, margin: "18px 0" }}>
          <div style={{ display: "flex", gap: 10 }}>
            <CheckCircle2 size={18} color="var(--tm3-primary-ink)" style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
            <span><strong>Keyboard Navigation & Focus Management:</strong> Interactive controls, navigation menus, and modal dialogs support keyboard navigation with visible focus indicators, Escape-to-close handling, and modal focus trapping.</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <CheckCircle2 size={18} color="var(--tm3-primary-ink)" style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
            <span><strong>Semantic HTML & Screen Reader Support:</strong> Forms include explicit labels, icon-only controls carry descriptive ARIA labels, and live status or error notices use polite/assertive ARIA announcements.</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <CheckCircle2 size={18} color="var(--tm3-primary-ink)" style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
            <span><strong>Contrast & Motion Preferences:</strong> Light and dark surface tokens maintain readable text contrast, and carousels respect user pause controls and <code>prefers-reduced-motion</code> system preferences.</span>
          </div>
        </div>

        <h2>2. Known Limitations & Ongoing Work</h2>
        <p>
          Some engineering learning aids (such as third-party embedded video streams, PDF syllabus brochures, and complex
          interactive code outputs) may occasionally present accessibility gaps. We actively add captions, structured
          text alternatives, and keyboard-accessible study tools with every release.
        </p>

        <h2>3. Compatibility</h2>
        <p>
          TerraMatrix Academy is designed to work with modern desktop and mobile browsers (Chrome, Edge, Firefox, Safari)
          and assistive technologies including NVDA, JAWS, VoiceOver, and TalkBack.
        </p>

        <h2>4. Feedback & Accessibility Support Channel</h2>
        <p>
          If you encounter any accessibility barrier, need a course syllabus or assessment in an alternative format, or
          wish to report an issue, please contact our Accessibility & Grievance team:
        </p>
        <div className="tm3-legal-highlight">
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
            <Mail size={16} aria-hidden="true" /> <strong>Email:</strong> <code>{LEGAL_PROFILE.grievanceEmail}</code> (cc <code>{LEGAL_PROFILE.complianceEmail}</code>)
          </p>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
            <ShieldCheck size={16} aria-hidden="true" /> <strong>Subject Line:</strong> <code>Accessibility Barrier Report — {LEGAL_PROFILE.brandName}</code>
          </p>
          <p style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0" }}>
            <MapPin size={16} aria-hidden="true" /> <strong>Address:</strong> {LEGAL_PROFILE.registeredOfficeAddress}
          </p>
          <p style={{ margin: "6px 0", fontSize: 13, color: "var(--tm3-text-soft)" }}>
            We aim to acknowledge accessibility requests within 2 business days and provide an accessible alternative or remediation timeline within 7 business days.
          </p>
        </div>
      </div>
    </div>
  );
}
