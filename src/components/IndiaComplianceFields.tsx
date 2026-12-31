import { Link } from "react-router-dom";
import {
  TERMS_VERSION,
  UNDER_13_NOTICE,
  isAgeGateSessionBlocked,
  markAgeGateSessionBlocked,
  type AgeBracket,
} from "../lib/indiaCompliance";

export function IndiaComplianceFields({
  ageBracket,
  onAgeChange,
  termsAccepted,
  onTermsChange,
  idPrefix,
}: {
  ageBracket: AgeBracket;
  onAgeChange: (next: AgeBracket) => void;
  termsAccepted: boolean;
  onTermsChange: (checked: boolean) => void;
  idPrefix: string;
}) {
  const blocked = isAgeGateSessionBlocked();

  return (
    <div style={{ display: "grid", gap: 12, marginTop: 4 }}>
      <label className="tm3-field" htmlFor={`${idPrefix}-age-bracket`}>
        Age group
        <select
          id={`${idPrefix}-age-bracket`}
          value={blocked ? "under_13" : ageBracket}
          disabled={blocked}
          onChange={(event) => {
            const next = event.target.value as AgeBracket;
            if (next === "under_13") {
              markAgeGateSessionBlocked();
            }
            onAgeChange(next);
          }}
        >
          <option value="">Select age group</option>
          <option value="under_13">Under 13 years</option>
          <option value="13_to_17">13 to 17 years</option>
          <option value="18_plus">18 years or older</option>
        </select>
      </label>

      {blocked && (
        <div
          role="status"
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            background: "var(--tm3-danger-soft)",
            border: "1px solid var(--tm3-border)",
            color: "var(--tm3-ink)",
            fontSize: "0.8rem",
            lineHeight: 1.5,
          }}
        >
          {UNDER_13_NOTICE}
        </div>
      )}

      <label
        htmlFor={`${idPrefix}-terms-agree`}
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
          fontSize: "0.84rem",
          lineHeight: 1.5,
          color: "var(--tm3-text-soft)",
          cursor: "pointer",
        }}
      >
        <input
          id={`${idPrefix}-terms-agree`}
          type="checkbox"
          checked={termsAccepted}
          onChange={(event) => onTermsChange(event.target.checked)}
          style={{ width: 18, height: 18, minHeight: 18, marginTop: 2, flexShrink: 0 }}
        />
        <span>
          I agree to the{" "}
          <Link to="/terms" target="_blank" rel="noreferrer" style={{ color: "var(--tm3-primary-ink)", textDecoration: "underline", fontWeight: 700 }}>
            Terms of Service (v{TERMS_VERSION})
          </Link>{" "}
          and{" "}
          <Link to="/privacy" target="_blank" rel="noreferrer" style={{ color: "var(--tm3-primary-ink)", textDecoration: "underline", fontWeight: 700 }}>
            Privacy Notice (DPDP Act 2023)
          </Link>
          .
        </span>
      </label>
    </div>
  );
}
