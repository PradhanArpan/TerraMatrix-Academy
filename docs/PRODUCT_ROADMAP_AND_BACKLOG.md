# TerraMatrix Academy — Master Product Roadmap & Future Handout

> **Living Document:** Keep this file updated whenever architectural decisions, deferred compliance items, or Phase 2/3 enhancements are discussed.
> **Last Updated:** 2026-12-31

---

## Status Snapshot (What Is Already Live on `terra-matrix-academy.vercel.app`)
- **Public Core:** Courses Catalogue (with Instructor + Affiliation on cards/details), Course Classroom, Opportunities & Events (`Webinars`, `Workshops`, `Internships & Fellowships`), Exam & Interview Prep (CBT Mock Tests, Interview & Viva Simulator, Exam Calendars), Knowledge Hub.
- **Portals & Cloud Sync:** Supabase PostgreSQL + Auth + Storage + `public.is_admin()` RLS + phone-normalizing login RPCs (`verify_student_access`, `verify_instructor_access`).
- **India Pre-Launch Compliance Scaffolding:** Neutral 13+ age gate + unchecked clickwrap Terms/DPDP checkbox (`user_consent_audit_log`), `#/grievance` portal (`grievance_takedown_notices`), `#/accessibility`, `#/privacy`, `#/terms`, and `src/lib/legalConfig.ts`.
- **CI Hygiene:** `.github/workflows/compliance-hygiene.yml` (`build`, `knip`, `jscpd`, `inventory:routes`, `@axe-core/cli`).

---

## Pending / Held Items (Do Not Forget)

### Hold A — Legal Text, Entity Details & Counsel Review
*(Tracked in detail in `docs/KEY_ITEMS_REQUIRING_LEGAL_REVIEW_INDIA.md` and `src/lib/legalConfig.ts`)*
- [ ] Confirm final registered legal entity name (`legalEntityName`).
- [ ] Assign named **Grievance Officer / DPO** (`grievanceOfficerName`), complete Indian street address (`registeredOfficeAddress`), and confirm email forwarding (`grievance@`, `compliance@`).
- [ ] Lawyer review of DPDP Act 2023 Section 9 (age 18 vs 13+ cutoff), IT Rules 2021 takedown SLAs, IP retention policy, and Engineering liability disclaimer wording.
- [ ] Point custom domain in Vercel + DNS when ready.

### Hold B — Phase 2 Feature-Flagged Surfaces (`src/lib/launchConfig.ts`)
- [ ] **`showLearningLibraryPublic`**: Recorded lessons & creator video curation (`#/learning-videos`).
- [ ] **`showTmaShortsPublic`**: High-density concept explainer reels (`#/tma-shorts`).
- [ ] **`showPaymentsTabInAdmin`**: Payment tracking tab.

### Hold C — Indian Payments & Subscriptions (Deferred)
- [ ] Integrate **Razorpay** or **Cashfree** checkout + webhook endpoint (keep webhook on `CLAUDE.md` **Never-Delete List**).
- [ ] RBI E-Mandate compliance (24h pre-debit notice, AFA > ₹15,000, one-click self-serve cancellation without dark patterns).
- [ ] Clear GST (`18%`, SAC `999293`/`999294`, `CIN`/`GSTIN` on invoices) and automated confirmation emails (Resend / Supabase Edge Function).

### Hold D — Multi-Device Workspace Sync
- [ ] Move classwork items, student submissions, attendance, and CBT/Viva attempt history from `localStorage` to Supabase PostgreSQL tables with learner/instructor RLS.

---

## Active & Planned Growth Pillars (1 → 4)

### Pillar 1 — Broaden Beyond `"Engineering"` + Promote Opportunities *(Implementing Now)*
- Generalize top-level Academy framing & discipline taxonomy (`DISCIPLINE_TRACKS` supporting Engineering, Earth/Geospatial, Computation/AI, and future Natural/Social Sciences & Management without rewriting UI).
- Promote **`Opportunities & Events`** with **Internships & Fellowships** as primary tab, sorted strictly by **nearest upcoming deadline** (`deadlineIso`), plus a **"Closing Soon" free opportunities strip** on the Homepage.

### Pillar 2 — Automated Opportunities Retrieval (`n8n` + Supabase Pipeline) *(Planned Next)*
- **Goal:** Pull high-intent free organic traffic via verified, deadline-sorted Internships, Research Fellowships (`IIT`, `NIT`, `IISc`, `CSIR`, `SERB`, `ISRO`, `DRDO`, `AICTE`, `DAAD/Mitacs`), and competitions.
- **Pipeline:** `n8n` daily cron -> official RSS/HTML fetchers -> LLM schema extraction (`deadline_iso`, `stipend`, `eligibility`, `official_url`, `source_hash`) + URL health check -> Supabase `opportunities` table (`status = 'pending_review'`) -> 1-click Admin approval (`#/admin`) -> auto-archive expired (`deadline_iso < current_date`).

### Pillar 3 — Serious Assessment Engine (`Exam & Interview Prep`) *(Implementing Now)*
- Replace casual mock-tab look with textbook-grade **KaTeX math rendering**, **MCQ + MSQ (Multiple Select) + NAT (Numerical Answer Type with tolerance)** support.
- Separate **`PYQ Archive`** (filterable by Exam, Year, Subject, Topic), **`Topic Tutor Mode`** (untimed, immediate KaTeX step-by-step solutions), and **`Timed CBT Console`**.
- **Future Phase 3b (Supabase Question Bank + AI Ingestion):** Move `exam_questions` to Supabase + add PYQ PDF/answer-key ingestion pipeline.

### Pillar 4 — NotebookLM-Style **Knowledge Hub** (`Concept Dictionary` + `Topic Studio` + `AI Tutor`) *(Planned Next)*
- Replace underwhelming static lists with:
  1. **Dynamic React Concept Dictionary:** Instant fuzzy search, A–Z & discipline filter, KaTeX equations, misconceptions, cross-links to PYQs & codes.
  2. **NotebookLM-Style Multi-Modal Topic Studio (`topic_studio_packs` cached in Supabase):**
     - **Structured Brief & Intuition**
     - **Visual Concept Map / Flowchart (Mermaid / SVG)**
     - **Formula & Code Reference Card (KaTeX + Python/MATLAB snippet)**
     - **Active-Recall Flashcards & 3-Question Check**
  3. **Grounded Topic Q&A Tutor:** Supabase Edge Function + Gemini API + `pgvector` RAG scoped strictly to TerraMatrix notes, codes, and handbooks, with daily free-tier rate limits and Admin pre-generation controls to prevent API runaway costs.
