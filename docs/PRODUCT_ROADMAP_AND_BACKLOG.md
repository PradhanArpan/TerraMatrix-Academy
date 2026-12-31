# TerraMatrix Academy — Master Product Roadmap & Future Handout

> **Living Document:** Keep this file updated whenever architectural decisions, deferred compliance items, or Phase 2/3 enhancements are discussed.
> **Last Updated:** 2026-12-31

---

## Status Snapshot (Updated 2026-12-31)
- **Public Core:** Courses Catalogue (with Instructor + Affiliation on cards/details), Course Classroom, **Free Learner Accounts** (`#/student-login?mode=free` email signup/login with Neutral 13+ Age Gate + Terms/DPDP v3.2 clickwrap unlocking 50-question Comprehensive Mock CBT & full question sets, while guests get quick 16-question previews and isolated guest attempt history), Opportunities & Events (`Internships & Fellowships` default tab with `University / College Event` & `Scholarship` types, thin full-width horizontal `.tm3-opp-row` layout, honest tentative/closed states, `Webinars`, `Workshops`), Serious Exam & Interview Archive (`#/exam-prep` two-pane `tm3-exam-shell` with `Question Papers & Sets` + **Full Question Paper View** + Direct IIT/UPSC/ISRO **Master PYQ PDF Archive**, paginated `Topic Question Bank`, `Technical Viva & Boards`, live 2027 `Official Exam Calendar` with strikethrough on closed windows & next-cycle notices, and `Timed CBT Console`), Knowledge Hub (NotebookLM-style Topic Studio + Dynamic React Concept Dictionary + Standards/Handbooks/Calculators), and persistent cross-route Admin/Student/Instructor sessions across Home navigation.
- **Pillar 2 & Exam Automation Live on Supabase + `n8n`:**
  - Migrations applied (`20261231_opportunities_pipeline.sql`, `20261231_exam_papers_and_questions.sql`, `20261231_sync_opportunities_v2.sql`).
  - Edge Functions deployed & smoke-tested on `dhmbdtogiftzijdhxsnl` (`crawl-opportunities` checking 11 opportunity portals + 5 exam portals; `ingest-exam-paper` batch upserting into `exam_papers` & `exam_questions`).
  - `n8n` workflow `TMA_Crawl` live & published on `https://terra-matrix-academy.app.n8n.cloud/` (plus importable `automation/n8n-exam-calendar-watcher.json` & `automation/n8n-pyq-paper-ingestor.json`).
- **Portals & Cloud Sync:** Supabase PostgreSQL + Auth + Storage + `public.is_admin()` RLS + phone-normalizing login RPCs (`verify_student_access`, `verify_instructor_access`).
- **India Pre-Launch Compliance Scaffolding:** Neutral 13+ age gate + unchecked clickwrap Terms/DPDP checkbox (`user_consent_audit_log`), `#/grievance` portal (`grievance_takedown_notices`), `#/accessibility`, `#/privacy`, `#/terms`, and `src/lib/legalConfig.ts`.
- **CI Hygiene & Verification Gate:** `.github/workflows/compliance-hygiene.yml` (`build`, `knip`, `jscpd`, `inventory:routes`, `@axe-core/cli`). Static suite verified clean on latest code (`BUILD=0`, `LINT=0`, `INV=0`, `KNIP=0`, `JSCPD=0` at 1.73%, `IMP=0`). Live browser visual check on `pro` hit `429 RESOURCE_EXHAUSTED` quota prior to push and should be verified directly on the live Vercel deploy (`https://terra-matrix-academy.vercel.app/`).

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

### Pillar 1 — Broaden Beyond `"Engineering"` + Promote Opportunities *(Implemented)*
- Generalized top-level Academy framing & discipline taxonomy (`DISCIPLINE_TRACKS` supporting Engineering, Earth Sciences, Computation/AI, Biosciences, and Interdisciplinary domains).
- Promoted **`Opportunities & Events`** with **Internships & Fellowships** as the primary tab, rendered in thin full-width horizontal rows (`.tm3-opp-row`), verified official portals (`https://www.lntecc.com/scholarship-for-engineering-students/`, IITK SURGE tentative notice), and a bottom-aligned 3-card strip on the Homepage.

### Pillar 2 — Automated Opportunities Retrieval (`n8n` + Supabase Pipeline) *(Pipeline Built; Pending Supabase SQL + Edge Deploy)*
- **Implemented:** `supabase/migrations/20261231_opportunities_pipeline.sql` (live-deadline RLS), `supabase/functions/crawl-opportunities/index.ts` (live institutional link crawler + HTML intake status parser), `automation/n8n-opportunities-workflow.json` (`0 6 * * *` IST cron), `fetchPublicOpportunities()` live feed hydration, and the Admin Moderation Queue (`#/admin` -> `Knowledge Hub`).
- **Remaining Ops Step:** Run the `20261231_opportunities_pipeline.sql` migration in Supabase SQL Editor, deploy `crawl-opportunities` Edge Function, and import `automation/n8n-opportunities-workflow.json` into `n8n`.

### Pillar 3 — Serious Assessment Engine (`Exam & Interview Prep`) *(UI & Schema Implemented; Bulk Bank Ingestion Next)*
- Built a serious two-pane repository (`#/exam-prep`) with textbook-grade **KaTeX math rendering**, **MCQ + MSQ + NAT** support, **Full Question Paper View (`Read Full Paper`)**, paginated **Topic Question Bank (`10/page`)**, **Technical Viva & Boards**, **Official Exam Calendar**, and **Timed CBT Console** (with honest verified track/question counts).
- **Remaining Phase 3b (Bulk Question Bank Ingestion):** Run `supabase/migrations/20261231_exam_papers_and_questions.sql` and wire bulk PYQ/mock ingestion scripts to scale toward large multi-exam paper repositories.

### Pillar 4 — NotebookLM-Style **Knowledge Hub** (`Concept Dictionary` + `Topic Studio` + `AI Tutor`) *(Implemented)*
- **Implemented:** Complete `#/knowledge-hub` rebuild with **Topic Studio** (5 curated multi-disciplinary Studio Packs with `Briefing & Exam Traps`, interactive theme-aware SVG `Visual Concept Map`, KaTeX `Equations & Code` snippets, `Flashcards & Check`, and `Ask Topic AI Tutor`), **Dynamic React Concept Dictionary** (A–Z bar, instant search, KaTeX formulas, misconception traps, cross-links to Topic Studio & Exam Prep), plus `Standards & Codes`, `Reference Handbooks`, and `Formula Calculators`.
- **Backend Ready:** `supabase/migrations/20261231_topic_studio_and_rag.sql` (`topic_studio_packs`) + `supabase/functions/knowledge-tutor/index.ts` (Gemini RAG with deterministic grounded citation fallback).
