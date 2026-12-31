# Key Items Requiring Legal Review (India Pre-Launch Backup)

> **Status:** Engineering Scaffolding Complete — **Final Legal Text & Jurisdiction Interpretation Require Qualified Indian Legal Counsel**
> **Target Audience:** Legal Counsel (India — DPDP Act 2023, IT Rules 2021, Indian Copyright Act 1957, Consumer Protection / RBI Payment Aggregator rules)
> **Scope Decision:** Engineering audience first (may expand to Universities/PUs later); **13+ independent age screen** retained; **India-focused now** (US DMCA registration deferred unless hosting US-targeted UGC later); **Razorpay / Cashfree payment gateway deferred** to the next phase.

---

## 1. Children's Privacy & Age Screening (DPDP Act 2023, Section 9 vs 13+ Gate)
- **Engineering Implemented:**
  - Neutral age-group selector (`Under 13 years`, `13 to 17 years`, `18 years or older`) with **no pre-checked default** and **no hint at the expected choice** (`src/components/IndiaComplianceFields.tsx`).
  - Session-level retry block (`tm_age_gate_blocked`) if `Under 13 years` is selected so a visitor cannot immediately flip to `18+` in the same session.
- **⚖️ Requires Lawyer Review:**
  - India's **DPDP Act, 2023 (Section 9)** defines a "child" as an individual under **18 years of age** and requires *verifiable parental consent* (when rules notify mechanisms such as DigiLocker/guardian tokens), whereas general EdTech practice and COPPA/global norms treat **under 13** as the strict cutoff.
  - Counsel must confirm whether **13–17 learners** accessing courses or webinars require a **verifiable parent/guardian or institutional faculty consent flow** before full live enforcement in India, and sign off on exact wording in `src/pages/PrivacyPolicy.tsx` and the consent checkbox.

---

## 2. Copyright Takedowns & Intermediary Safe Harbour (India vs US DMCA)
- **Engineering Implemented:**
  - Public Takedown & Grievance Redressal intake page at `#/grievance` (`src/pages/GrievancePortal.tsx`) backed by `public.grievance_takedown_notices` (`supabase/migrations/20261015_admin_auth_storage_and_india_compliance.sql`).
  - References **Indian Copyright Act, 1957** (Section 52(1)(c) / Rule 75 notice-and-takedown) and **IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021** instead of U.S. Copyright Office DMCA agent registration.
- **⚖️ Requires Lawyer Review:**
  - Confirm Grievance Officer name, physical Indian office address, and statutory **24-hour acknowledgement / 15-day or 36-hour takedown** SLA wording under IT Rules 2021 and Copyright Rules 2013 (Rule 75).
  - Confirm repeat-infringer termination policy for user/instructor-submitted content (videos, MOOC syllabi, creator submissions) and whether U.S. DMCA registration should be added later if TerraMatrix hosts general third-party UGC for U.S. users.

---

## 3. Clickwrap Terms Acceptance & Audit Trail
- **Engineering Implemented:**
  - Explicit **unchecked clickwrap checkbox** (`I agree to the Terms of Service (v3.2) and Privacy Notice (DPDP Act 2023)`) on Free Learner accounts (`src/pages/StudentLogin.tsx` via `registerOrVerifyFreeLearner` -> `public.free_learners`), public course registrations, webinar/workshop registrations, and homepage enquiries (`validateIndiaCompliance` in `src/components/IndiaComplianceFields.tsx`).
  - Timestamped audit logging into `public.user_consent_audit_log` with `terms_version`, `privacy_version`, `age_confirmed_13_plus`, `context`, and `user_agent` (and guest CBT exam attempts isolated to an anonymous non-PII bucket with one-click local clear).
- **⚖️ Requires Lawyer Review:**
  - Review whether IP addresses should be stored or truncated/hashed in `user_consent_audit_log` and `free_learners` (data minimisation under DPDP Act 2023).
  - Review Limitation of Liability / Technical & Educational Calculation Disclaimer wording (`src/pages/TermsOfService.tsx` Section 6) for calculators, AI Subject Tutor responses, and exam prep modules, and confirm governing courts (`Bengaluru` / `Kolkata`, India).
  - Establish a re-prompt workflow whenever `TERMS_VERSION` (`3.2`) or `PRIVACY_VERSION` (`DPDP-2023-2026.1`) increases materially.

---

## 4. Accessibility Compliance (RPwD Act 2016 / IS 17802 / WCAG 2.1 AA)
- **Engineering Implemented:**
  - Published native `#/accessibility` page (`src/pages/AccessibilityStatement.tsx`), removed third-party overlay reliance, added modal focus-trapping + Escape handling (`useModalAccessibility`), semantic buttons, `aria-label`s, inline notices/confirm modals, and Reduced Motion / Dark Mode support.
- **⚖️ Requires Lawyer Review:**
  - Confirm response SLA commitments (currently listed as 2 business days acknowledgement / 7 business days alternative or remediation) and escalation contact under India's **Rights of Persons with Disabilities Act, 2016** and **IS 17802 (GIGW 3.0)** if targeting public universities (PUs) / government institutions.

---

## 5. Future Paid Subscriptions & Payment Gateway (Deferred: Razorpay / Cashfree)
- **Deferred Architecture Reminder:**
  - When integrating **Razorpay** or **Cashfree** later:
    - Comply with **RBI E-Mandate rules** (pre-debit notifications 24h in advance, AFA for > ₹15,000, one-click mandate cancellation without dark patterns).
    - Clearly disclose **GST (18% SAC 999293/999294)**, refund window, and renewal cadence before checkout.
    - Keep webhook routes (`razorpay-webhook` / `cashfree-webhook`) on `CLAUDE.md`'s **Never-Delete List** and update `scripts/generate-route-inventory.ts`.

---

## 6. Entity Details to Fill Before Production Launch
Replace placeholder institutional/legal details across `PrivacyPolicy.tsx`, `TermsOfService.tsx`, `GrievancePortal.tsx`, and `AccessibilityStatement.tsx` once registered:
- Exact legal entity name (**TerraMatrix Technologies** vs **TerraMatrix Engineering & Environmental Geotechnics Private Limited** — currently mixed across `TermsOfService.tsx` and `PrivacyPolicy.tsx`).
- Named **Grievance Officer / Data Protection Officer**, registered street address, and phone number.
- CIN / GSTIN on receipts/invoices when paid courses go live.
