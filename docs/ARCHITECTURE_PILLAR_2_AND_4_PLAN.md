# Detailed Technical Architecture Plan: Pillar 2 (Automated Opportunities) & Pillar 4 (Knowledge Studio + AI Tutor)

> **Purpose:** Complete implementation blueprint for **Pillar 2** (`n8n` + Supabase automated Internships & Fellowships pipeline) and **Pillar 4** (NotebookLM-style Concept Dictionary + Multi-Modal Topic Studio + Grounded AI Tutor), designed to scale organic learner traffic safely without runaway LLM costs.

---

## PILLAR 2 — Automated Internships, Fellowships & Research Calls (`n8n` + Supabase)

### 1. Why This Drives Organic Traffic
Students and researchers share live deadline alerts ("IIT SURGE", "IASc-INSA-NASI Summer Fellowship", "ISRO", "CSIR", "DAAD WISE", "Mitacs") far faster than static course pages. Promoting **Internships & Fellowships** first and keeping them automatically **verified, deadline-sorted, and never expired** turns TerraMatrix into a bookmarkable daily resource.

### 2. Supabase Schema (`public.opportunities`)
```sql
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  source_hash text unique not null, -- sha256(normalized_official_url + '|' + deadline_iso)
  title text not null,
  organization text not null,
  category text not null check (category in ('Research Fellowship', 'Industrial Internship', 'Hackathon & Competition', 'Scholarship', 'Call for Papers')),
  discipline text not null, -- Uses unified DISCIPLINE_TRACKS (Engineering, Earth Sciences, Computation/AI, Biosciences, Interdisciplinary)
  specialization text,
  stipend_or_prize text,
  location text,
  mode text check (mode in ('On-site', 'Remote', 'Hybrid')),
  deadline_iso date, -- NULL only for genuinely rolling programmes (is_rolling = true)
  is_rolling boolean not null default false,
  official_url text not null,
  source_feed text, -- Which institutional feed discovered it
  eligibility text,
  description text,
  moderation_status text not null default 'pending_review'
    check (moderation_status in ('pending_review', 'approved', 'rejected', 'expired')),
  http_last_checked_at timestamptz,
  http_status integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_live_deadline
  on public.opportunities (moderation_status, is_rolling, deadline_iso asc);
```

- **Public Read RLS:** `moderation_status = 'approved' and (is_rolling = true or deadline_iso >= current_date)`. Expired rows automatically disappear from public queries without manual cleanup.
- **Service-Role Write (`n8n`) / Admin RLS (`public.is_admin()`):** `n8n` inserts/upserts via Supabase Service Role or a dedicated authenticated Edge Function (`n8n-opportunities-ingest`), never exposing service credentials to the browser.

### 3. `n8n` Automation Workflow (Node-by-Node)
1. **Schedule Trigger (`0 6 * * *` IST — 6:00 AM daily):**
   - Runs automatically every morning (plus manual webhook trigger from Admin).
2. **Source Registry Reader (HTTP Request -> JSON/RSS/Sitemap Watchlist):**
   - Fetch curated official feeds & portals:
     - IIT/IISc/NIT Research Fellowship announcements (`IITK SURGE`, `IITM PALS`, `IISc Summer`, `IASc-INSA-NASI`)
     - Government & Research Labs (`ISRO Careers`, `CSIR`, `SERB/ANRF`, `DRDO`, `AICTE Internship`, `MyGov Innovation`)
     - Global & Cross-Disciplinary Calls (`DAAD`, `Mitacs`, `UN/UNESCO Youth`, `Climate/Geospatial fellowships`)
3. **HTML Clean & Deduplication Pre-Filter (Code Node):**
   - Extract visible text + anchor links (`<a href>`), drop navigation boilerplate, compute candidate URL hash.
   - Query Supabase `opportunities?select=source_hash` to skip already-processed notices *before* paying for an LLM call.
4. **LLM Structured Extraction (Gemini Flash / OpenAI JSON Mode):**
   - Prompt extracts **strict schema JSON**: `title`, `organization`, `category`, `discipline`, `stipend_or_prize`, `deadline_iso` (`YYYY-MM-DD` parsed safely from text like *"15 Feb 2027"*), `is_rolling`, `eligibility`, `mode`, `official_url`, `confidence_score` (`0..1`).
   - Rule: Reject vague blog posts or third-party aggregators; only allow direct institutional domains (`.ac.in`, `.edu`, `.gov.in`, `.nic.in`, `.org`, verified corporate careers).
5. **Link Liveness & Domain Check (HTTP HEAD/GET Node):**
   - Verify `official_url` returns `200`/`301`/`302` (`< 400`) over HTTPS; otherwise discard.
6. **Upsert into Supabase (`moderation_status` Routing):**
   - If domain is in trusted `.gov.in` / `.ac.in` allowlist AND `confidence_score >= 0.85` -> auto-publish (`approved`) OR keep `pending_review` if flagged.
   - Everything else -> `pending_review` in `#/admin` (**Approvals & Moderation** queue).
7. **Admin Digest + Auto-Expiry Cron:**
   - Daily summary notification to Admin (`N new closing-soon calls awaiting review`).
   - Nightly SQL/n8n step marks `deadline_iso < current_date` as `expired` and verifies link health weekly.

---

## PILLAR 4 — Rebuilding **Knowledge Hub** Into a NotebookLM-Style Study Workspace

### 1. Why the Old Hub Failed Learners
A static 2×2 page of 5 formulas, 5 code summaries, and a plain list of glossary definitions feels like a brochure rather than a study workspace. Learners want:
- **Instant concept lookup** (with equations, units, mistakes to avoid, and connected PYQs),
- **NotebookLM-style multi-angle synthesis** for any topic (Brief + Visual Diagram + Formula/Code + Active-Recall Flashcards),
- **Interactive Q&A Tutor** grounded strictly on verified notes & standards.

### 2. Three-Layer Knowledge Hub Architecture

#### Layer A — Dynamic React Concept Dictionary (`#/knowledge-hub` Default View)
- **Live Instant Search + A–Z Bar + Discipline Chips:** Filters across all terms (`Term`, `Symbol`, `Standard Code`, `Concept Tag`, `Formula`) in `< 15ms` client-side.
- **Interactive Split Drawer (Desktop) / Card Sheet (Mobile):** Clicking any concept opens:
  - **Core Definition & Physical/Domain Intuition** (rendered with KaTeX)
  - **Governing Equation + SI Units + Common Misconception Warning**
  - **Visual / Concept Links:** One-click jump to **related Study Code clauses**, **related PYQs (`#/exam-prep`)**, and **"Open Full Notebook Studio for this Topic"**.

#### Layer B — NotebookLM-Style Topic Studio (`public.topic_studio_packs` in Supabase)
Rather than paying LLM tokens every time a free student clicks a topic, each curated topic has a **structured JSON "Studio Pack"** stored in Supabase (generated once via Gemini + Admin-reviewed/edited in `#/admin`, with instant rendering for all users):
```json
{
  "slug": "seismic-ductile-detailing-is13920",
  "title": "Ductile Detailing & Capacity Design in RC Frames",
  "discipline": "Engineering & Built Environment",
  "sources": ["IS 456:2000", "IS 1893:2016", "IS 13920:2016"],
  "briefMarkdown": "Executive concept summary + physical intuition...",
  "studyGuideSections": [
    { "heading": "Core Principles", "bullets": ["..."] },
    { "heading": "Common Exam Traps", "bullets": ["..."] }
  ],
  "mermaidDiagram": "flowchart TD\n  A[Lateral Seismic Drift] --> B{Strong-Column Weak-Beam?}\n...",
  "formulaCards": [
    { "label": "Beam-Column Moment Ratio", "latex": "$$\\sum M_c \\ge 1.4 \\sum M_b$$", "units": "kN·m" }
  ],
  "codeSnippet": { "language": "python", "title": "SCWB Joint Capacity Check", "code": "..." },
  "flashcards": [
    { "front": "Why 135° hooks instead of 90° hoops?", "back": "Prevents concrete cover spalling from opening stirrups under cyclic compression." }
  ],
  "audioOverviewTranscript": "..."
}
```
Inside the UI, clicking a topic shows **5 NotebookLM-style studio tabs**:
1. **Briefing & Intuition** (clear layered narrative + real-world case + traps to avoid)
2. **Visual Map** (rendered SVG/Mermaid flowchart & causal concept map — zoomable, dark-mode themed)
3. **Equations & Code** (KaTeX equations, unit sanity checks, copyable Python snippet, plus integrated interactive Calculators & Study Codes)
4. **Flashcards & Check** (interactive flip-cards + 3 quick diagnostic questions)
5. **Ask Topic AI Tutor** (grounded side-chat scoped to *this* topic & its cited references)

#### Layer C — Grounded AI Topic Tutor (Supabase Edge Function + `pgvector` RAG)
- **Database Extension:** Enable `vector` (`pgvector`) in Supabase:
  - `public.knowledge_chunks (id, topic_slug, source_title, section_ref, content, embedding vector(768))`
  - Chunk size: ~450 tokens with 60-token overlap over TerraMatrix study notes, standard clause summaries, handbook chapters, and course outlines.
- **Supabase Edge Function (`functions/v1/knowledge-tutor`):** *(Add to `CLAUDE.md` Never-Delete List once deployed)*
  1. Validates session / rate limit (**Anonymous preview:** cached FAQ/briefs only or 3 questions/day via Turnstile; **Signed-in Learners:** 20–30 grounded tutor turns/day).
  2. Embeds user question -> runs `match_knowledge_chunks(embedding, topic_slug, match_count=5)` via cosine similarity in Postgres.
  3. Calls **Gemini 2.5 Flash** with strict grounding instructions:
     - Answer strictly using retrieved context + standard domain formulas in KaTeX;
     - Cite retrieved source chunks inline (`[IS 456 Cl. 38.1]`, `[Handbook Ch. 2]`);
     - Explicitly state *"Not verified in the current reference pack"* when context is insufficient rather than hallucinating.
  4. **Document Upload Option (Phase 4b):** Authenticated learners/instructors upload PDF syllabus/notes (< 5 MB) -> parsed client-side or via Edge Function into ephemeral session chunks -> renders a temporary NotebookLM-style Briefing + Flashcards + Q&A view (with DMCA/Copyright India clickwrap declaration + 24h auto-purge for uploads).

### 3. Cost & Compliance Guardrails
- **Zero Per-View LLM Burn:** Topic Studio Packs (Briefing, Mermaid Visual, Equations, Flashcards) are cached in Postgres/CDN.
- **Strict Grounding + Citation:** Prevents fabricated IS code clauses or dangerous engineering numbers (plus existing Section 6 disclaimer that educational aids are not stamped commercial designs).
- **Secrets Hygiene:** Gemini API key lives **only** inside Supabase Edge Function Secrets (`SUPABASE_SECRETS`), never in `VITE_*` frontend variables.
