# Agent Rules & Codebase Hygiene Charter (TerraMatrix Academy)

## Core Philosophy
1. Deleting code is a first-class engineering task. AI assistants must simplify, refactor, and prune rather than blindly accumulate files.
2. Every change must be small, reviewable, and accompanied by deterministic verification proof.
3. Before writing new utility functions or components, search existing helpers (`src/lib/` and `src/components/Ui.tsx`) and reuse them.

---

## 1. The Never-Delete List (MANDATORY GUARDRAIL)
Never delete, rename, or unbind the following files, endpoints, or callbacks without explicit written authorization:
- **Payment & Subscription Webhooks:** `supabase/functions/stripe-webhook/*` or any route handling `customer.subscription.*`, `invoice.payment_*`.
- **Authentication Callbacks:** Supabase Auth redirect handlers (`/auth/v1/callback`, OAuth Google/GitHub callback URLs).
- **Scheduled Operational Crons:** `supabase/functions/compliance-alerts-cron/*`, `supabase/functions/crawl-opportunities/*`, `supabase/functions/ingest-exam-paper/*`, `supabase/functions/knowledge-tutor/*` (DMCA/compliance monitors, n8n crawlers/ingestors, and Knowledge Hub grounded tutor).
- **Transactional Email Workers:** Resend/SendGrid delivery endpoints.
- **Public Legal Endpoints:** `src/pages/TermsOfService.tsx`, `src/pages/PrivacyPolicy.tsx`, `src/pages/GrievancePortal.tsx`, `src/pages/AccessibilityStatement.tsx`.
- **Auditable Log Tables:** `user_consent_audit_log`, `grievance_takedown_notices`, `dmca_takedown_notices`, `dmca_repeat_infringers`, `opportunities`.

*Reason:* External services (Stripe, OAuth providers, U.S. Copyright Office) invoke these endpoints from outside this repository. Static code analysis (like Knip) will wrongly flag them as "unused".

---

## 2. Post-Feature Cleanup Routine
After completing ANY feature, the AI assistant MUST execute:
1. **Search before writing:** Check `src/lib/` and `src/components/Ui.tsx` for existing helpers (formatters, date handlers, badges, buttons) before creating new ones.
2. **Deterministic dead code check:** Run `npm run audit:deadcode` (`knip`).
3. **Deterministic duplicate check:** Run `npm run audit:dupes` (`jscpd`).
4. **Route Inventory Sync:** Run `npm run inventory:routes` to ensure all endpoints match `docs/API_AND_ROUTE_INVENTORY.md`.
5. **Run the `/simplify` pass:** Review git diff for unnecessary abstractions, duplicated types, and unused imports.

---

## 3. Accessibility & Compliance Verification
- Never use automated overlay widgets (AccessiBe/UserWay). Implement native semantic HTML and ARIA.
- Ensure all interactive controls have `:focus-visible` styling and accessible names.
- Ensure all forms have explicit `<label htmlFor="...">` associations.
- Verify color contrast passes WCAG 2.2 AA (4.5:1 normal text, 3:1 large text).

---

## 4. Continuous Portal Quality, Design & Live QA Gate
Before committing or pushing any UI, CSS, routing, or database change, verify the portal end-to-end against these checks:

1. **Automated Design & Code Quality:**
   - Run `npm run build` (`tsc -b && vite build`), `npx eslint` on modified files, `npm run inventory:routes`, `npm run audit:dupes`, and `npx --yes impeccable detect --json src`.
2. **Accessibility & Keyboard UX:**
   - Never use `window.alert()` or `window.confirm()` in user/admin flows; reuse `<InlineNotice>` and `<ConfirmModal>` from `src/components/Ui.tsx`.
   - Attach `useModalAccessibility` (`src/lib/useModalAccessibility.ts`) to every modal/dialog for `Escape`-to-close, `Tab`/`Shift+Tab` focus trapping, and focus restoration.
   - Give every icon-only or symbol-only (`×`, `<X />`) button an explicit `aria-label` (with `aria-hidden="true"` on decorative icons), use native `<button>` instead of `<div onClick>`, and provide Pause/Resume + `prefers-reduced-motion` support on auto-advancing carousels.
3. **UX Copy & Formatter Consistency:**
   - Keep `"Enrol"` / `"Enrolment"` spelling uniform across UI copy, use `…` in placeholders, keep upload/payment copy accurate, and format course durations via `formatDuration` (`src/lib/catalogData.ts`) without appending extra `"hrs"`.
4. **Theming, Responsive Layout & Asset Base:**
   - Use `var(--tm3-*)` design tokens (never hardcoded light-only hex colors) so `[data-theme="dark"]` renders cleanly.
   - Test both Desktop (`1440×900`) and Mobile (`390×844`): verify the hamburger menu drawer, DPDP consent banner clearance over hero CTAs, and the Admin mobile `<select>` switcher (`.tm3-admin-mobile-nav` at `<= 900px`).
   - Keep `vite.config.ts` `base` relative (`process.env.VITE_ASSET_BASE || '/'`) so previews and deployments serve their own built assets.
5. **Supabase & Route Integrity:**
   - Confirm `src/lib/appsScriptApi.ts` only queries tables defined in `supabase/schema.sql`, all routes (including `/accessibility` and `*` `NotFound`) render, and preview/live network logs have zero `404` Supabase calls or console errors.
