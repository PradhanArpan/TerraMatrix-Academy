import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileJson,
  FileUp,
  Pencil,
  RefreshCw,
  Trash2,
  Workflow,
} from "lucide-react";
import { Badge, ConfirmModal, InlineNotice } from "./Ui";
import { MathText } from "./MathText";
import {
  adminIngestExamPaperPayload,
  deleteAdminExamPaper,
  fetchAdminExamPapers,
  toggleExamPaperPublish,
  updateAdminExamQuestion,
  type AdminExamPaperSummary,
} from "../lib/appsScriptApi";

const N8N_PYQ_FORM_URL_KEY = "terramatrix_n8n_pyq_form_url";
const DEFAULT_N8N_PYQ_FORM_URL =
  "https://terra-matrix-academy.app.n8n.cloud/form/pyq-paper-ingest";
const N8N_PYQ_WORKFLOW_URL =
  "https://terra-matrix-academy.app.n8n.cloud/workflow/4Y8tkJL7RNULhhO0";

const SAMPLE_INGEST_PRESETS: Array<{ label: string; payload: Record<string, unknown> }> = [
  {
    label: "Sample: GATE Hydraulics",
    payload: {
      paperCode: "gate_ce_sample_import",
      paperTitle: "GATE Civil Sample Import Set",
      examFamily: "GATE",
      discipline: "Civil & Infrastructure",
      subjectName: "Civil Engineering",
      examYear: 2025,
      shiftSet: "Set 1",
      durationMinutes: 180,
      totalMarks: 100,
      isPublished: false,
      questions: [
        {
          questionNumber: 1,
          questionType: "NAT",
          topic: "Open Channel Hydraulics",
          subtopic: "Critical Depth",
          difficulty: "Intermediate",
          questionMd:
            "A rectangular channel of width $B = 2.0\\text{ m}$ carries a discharge $Q = 6.0\\text{ m}^3/\\text{s}$. Taking $g = 9.81\\text{ m/s}^2$, compute the critical depth $y_c$ (in m, rounded to 2 decimal places).",
          options: [],
          correctIndex: 0,
          natRange: [0.96, 0.99],
          natUnit: "m",
          explanationMd:
            "Unit discharge $q = Q/B = 3.0\\text{ m}^2/\\text{s}$. Critical depth $y_c = (q^2/g)^{1/3} = (9/9.81)^{1/3} \\approx 0.97\\text{ m}$.",
          formulaLatex: "y_c = \\left(\\frac{q^2}{g}\\right)^{1/3}",
          sourceCitation: "GATE Hydraulics Verification Sample",
          examYear: 2025,
          isSample: false,
        },
      ],
    },
  },
  {
    label: "Sample: Statistics & Bayes",
    payload: {
      paperCode: "stats_bayesian_sample_import",
      paperTitle: "Quantitative Statistics & Bayesian Inference Set",
      examFamily: "GATE",
      discipline: "General Engineering & Applied Sciences",
      subjectName: "Applied Statistics",
      examYear: 2025,
      shiftSet: "Model Set",
      durationMinutes: 60,
      totalMarks: 25,
      isPublished: false,
      questions: [
        {
          questionNumber: 1,
          questionType: "MCQ",
          topic: "Statistical Inference",
          subtopic: "Bayesian Conjugate Prior",
          difficulty: "Intermediate",
          questionMd:
            "Starting from a uniform prior $\\text{Beta}(1,1)$, 7 successes are observed in 10 independent Bernoulli trials. What is the posterior mean?",
          options: ["0.50", "0.67", "0.70", "0.75"],
          correctIndex: 1,
          explanationMd:
            "Posterior parameters are $\\alpha = 1+7=8, \\beta = 1+3=4$, giving posterior mean $8/(8+4) \\approx 0.67$.",
          sourceCitation: "TerraMatrix Statistics Reference",
          examYear: 2025,
          isSample: false,
        },
      ],
    },
  },
];

export function AdminPyqPapersSection() {
  const [papers, setPapers] = useState<AdminExamPaperSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
  const [expandedPaperId, setExpandedPaperId] = useState<string | null>(null);
  const [pendingDeletePaper, setPendingDeletePaper] = useState<AdminExamPaperSummary | null>(null);
  const [notice, setNotice] = useState<{ message: string; tone: "success" | "error" | "info" }>({
    message: "",
    tone: "info",
  });

  const [formUrl, setFormUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(N8N_PYQ_FORM_URL_KEY) || DEFAULT_N8N_PYQ_FORM_URL;
    } catch {
      return DEFAULT_N8N_PYQ_FORM_URL;
    }
  });
  const [showJsonImporter, setShowJsonImporter] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [editDraft, setEditDraft] = useState<{
    questionType: "MCQ" | "MSQ" | "NAT";
    topic: string;
    difficulty: "Foundational" | "Intermediate" | "Advanced";
    questionMd: string;
    options: [string, string, string, string];
    correctIndex: number;
    correctIndices: number[];
    natMin: string;
    natMax: string;
    natUnit: string;
    explanationMd: string;
    sourceCitation: string;
  } | null>(null);

  const refreshPapers = useCallback(async () => {
    setLoading(true);
    const list = await fetchAdminExamPapers();
    setPapers(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshPapers();
  }, [refreshPapers]);

  const draftCount = useMemo(() => papers.filter((p) => !p.isPublished).length, [papers]);
  const publishedCount = useMemo(() => papers.filter((p) => p.isPublished).length, [papers]);

  const filteredPapers = useMemo(() => {
    if (statusFilter === "draft") return papers.filter((p) => !p.isPublished);
    if (statusFilter === "published") return papers.filter((p) => p.isPublished);
    return papers;
  }, [papers, statusFilter]);

  const handleSaveFormUrl = (value: string) => {
    setFormUrl(value);
    try {
      localStorage.setItem(N8N_PYQ_FORM_URL_KEY, value.trim() || DEFAULT_N8N_PYQ_FORM_URL);
    } catch {
      // Ignore storage errors
    }
  };

  const handleTogglePublish = async (paper: AdminExamPaperSummary) => {
    const nextState = !paper.isPublished;
    const res = await toggleExamPaperPublish(paper.id, nextState);
    if (!res.ok) {
      setNotice({
        message: res.error || "Could not update paper publish status. Ensure you are signed in with Admin privileges.",
        tone: "error",
      });
      return;
    }
    setPapers((prev) => prev.map((p) => (p.id === paper.id ? { ...p, isPublished: nextState } : p)));
    setNotice({
      message: nextState
        ? `"${paper.paperTitle}" published live to Examination & CBT Simulator.`
        : `"${paper.paperTitle}" moved back to Draft queue.`,
      tone: "success",
    });
  };

  const confirmDeletePaper = async () => {
    if (!pendingDeletePaper) return;
    const target = pendingDeletePaper;
    setPendingDeletePaper(null);
    const res = await deleteAdminExamPaper(target.id);
    if (!res.ok) {
      setNotice({
        message: res.error || "Could not delete paper from Supabase.",
        tone: "error",
      });
      return;
    }
    setPapers((prev) => prev.filter((p) => p.id !== target.id));
    if (expandedPaperId === target.id) setExpandedPaperId(null);
    setNotice({ message: `Removed "${target.paperTitle}" and its questions.`, tone: "success" });
  };

  const handleJsonFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonText(String(reader.result || ""));
    };
    reader.readAsText(file);
  };

  const handleRunDirectIngest = async () => {
    if (!jsonText.trim()) {
      setNotice({ message: "Paste or upload a valid exam paper JSON payload first.", tone: "error" });
      return;
    }
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonText) as Record<string, unknown>;
    } catch {
      setNotice({ message: "Invalid JSON syntax. Please check brackets and quotes.", tone: "error" });
      return;
    }
    setIngesting(true);
    const res = await adminIngestExamPaperPayload(parsed);
    setIngesting(false);
    if (!res.ok) {
      setNotice({
        message:
          res.error ||
          "Ingestion failed. Sign in with your Supabase Admin account (not Demo Admin) before calling Cloud Functions.",
        tone: "error",
      });
      return;
    }
    setNotice({
      message: `Ingested "${res.paperCode}" (${res.insertedQuestions ?? 0} questions) into Draft queue.`,
      tone: "success",
    });
    setJsonText("");
    setShowJsonImporter(false);
    await refreshPapers();
  };

  const startEditingQuestion = (q: AdminExamPaperSummary["questions"][number]) => {
    setEditingQuestionId(q.id);
    setEditDraft({
      questionType: q.questionType,
      topic: q.topic,
      difficulty: q.difficulty,
      questionMd: q.questionMd,
      options: [q.options[0] || "", q.options[1] || "", q.options[2] || "", q.options[3] || ""],
      correctIndex: q.correctIndex,
      correctIndices: Array.isArray(q.correctIndices) ? q.correctIndices : [0],
      natMin: q.natRange ? String(q.natRange[0]) : "",
      natMax: q.natRange ? String(q.natRange[1]) : "",
      natUnit: q.natUnit || "",
      explanationMd: q.explanationMd,
      sourceCitation: q.sourceCitation,
    });
  };

  const handleSaveEditedQuestion = async () => {
    if (!editingQuestionId || !editDraft) return;
    if (!editDraft.questionMd.trim()) {
      setNotice({ message: "Question prompt text cannot be empty.", tone: "error" });
      return;
    }
    const cleanOptions = editDraft.options.map((o) => o.trim()).filter(Boolean);
    const natMinNum = Number(editDraft.natMin);
    const natMaxNum = Number(editDraft.natMax);
    const natRange: [number, number] | undefined =
      editDraft.questionType === "NAT" && !Number.isNaN(natMinNum) && !Number.isNaN(natMaxNum)
        ? [Math.min(natMinNum, natMaxNum), Math.max(natMinNum, natMaxNum)]
        : undefined;

    setSavingQuestion(true);
    const res = await updateAdminExamQuestion(editingQuestionId, {
      questionType: editDraft.questionType,
      topic: editDraft.topic,
      difficulty: editDraft.difficulty,
      questionMd: editDraft.questionMd,
      options: cleanOptions,
      correctIndex: editDraft.correctIndex,
      correctIndices: editDraft.correctIndices,
      natRange,
      natUnit: editDraft.natUnit,
      explanationMd: editDraft.explanationMd,
      sourceCitation: editDraft.sourceCitation,
    });
    setSavingQuestion(false);

    if (!res.ok) {
      setNotice({
        message: res.error || "Failed to update question in Supabase. Ensure Admin login is active.",
        tone: "error",
      });
      return;
    }

    setEditingQuestionId(null);
    setEditDraft(null);
    setNotice({ message: "Question updated in Supabase.", tone: "success" });
    await refreshPapers();
  };

  return (
    <section
      style={{
        padding: 20,
        borderRadius: 14,
        background: "var(--tm3-surface)",
        border: "1px solid var(--tm3-border)",
        display: "grid",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <span className="tm3-eyebrow" style={{ margin: 0 }}>
            n8n PDF Automation & Cloud PYQ Queue
          </span>
          <h3 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
            Official Question Paper PDF Ingestor & Draft Approval
          </h3>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--tm3-text-soft)", maxWidth: 740, lineHeight: 1.5 }}>
            Upload official GATE / UPSC ESE / SSC JE / BARC PDFs via your n8n PDF Ingestor form (or batch JSON directly as Admin).
            Imported papers land below as <strong>Drafts</strong> so you can inspect unverified answers before publishing live.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a
            href={formUrl || DEFAULT_N8N_PYQ_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tm3-button tm3-button--dark"
            style={{ fontSize: "0.78rem", minHeight: 34, padding: "6px 14px", textDecoration: "none" }}
          >
            <FileUp size={15} aria-hidden="true" /> Open n8n PDF Upload Form <ExternalLink size={12} aria-hidden="true" />
          </a>
          <a
            href={N8N_PYQ_WORKFLOW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="tm3-button tm3-button--outline"
            style={{ fontSize: "0.78rem", minHeight: 34, padding: "6px 12px", textDecoration: "none" }}
          >
            <Workflow size={15} aria-hidden="true" /> Edit n8n Workflow
          </a>
          <button
            type="button"
            className="tm3-button tm3-button--outline"
            style={{ fontSize: "0.78rem", minHeight: 34, padding: "6px 12px" }}
            onClick={() => setShowJsonImporter((prev) => !prev)}
          >
            <FileJson size={15} aria-hidden="true" /> {showJsonImporter ? "Hide JSON Import" : "Direct JSON Import"}
          </button>
        </div>
      </div>

      {/* Saved n8n Form URL configuration */}
      <div
        style={{
          padding: 12,
          borderRadius: 10,
          background: "var(--tm3-surface-muted)",
          border: "1px solid var(--tm3-border)",
          display: "flex",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <label style={{ fontSize: "0.76rem", fontWeight: 700, color: "var(--tm3-text-soft)" }} htmlFor="n8n-pyq-form-url">
          n8n Form URL:
        </label>
        <input
          id="n8n-pyq-form-url"
          type="url"
          value={formUrl}
          onChange={(e) => handleSaveFormUrl(e.target.value)}
          placeholder={DEFAULT_N8N_PYQ_FORM_URL}
          style={{ flex: "1 1 280px", fontSize: "0.78rem", padding: "6px 10px", borderRadius: 8 }}
        />
        <span style={{ fontSize: "0.74rem", color: "var(--tm3-text-soft)" }}>
          Use <code>/form/...</code> after clicking Publish in n8n (or <code>/form-test/...</code> during test mode).
        </span>
      </div>

      <InlineNotice message={notice.message} tone={notice.tone} onDismiss={() => setNotice({ message: "", tone: "info" })} />

      <ConfirmModal
        open={pendingDeletePaper !== null}
        title="Delete Exam Paper"
        message={
          pendingDeletePaper
            ? `Delete "${pendingDeletePaper.paperTitle}" (${pendingDeletePaper.questionCount} questions) permanently from Supabase?`
            : ""
        }
        confirmLabel="Delete Paper"
        onConfirm={() => void confirmDeletePaper()}
        onCancel={() => setPendingDeletePaper(null)}
      />

      {/* Optional Direct JSON Importer */}
      {showJsonImporter && (
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: "var(--tm3-surface-muted)",
            border: "1px solid var(--tm3-border-strong)",
            display: "grid",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <strong style={{ fontSize: "0.86rem", color: "var(--tm3-ink)" }}>
              Admin Direct JSON Batch Ingest (`ingest-exam-paper`)
            </strong>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SAMPLE_INGEST_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="tm3-button tm3-button--outline"
                  style={{ fontSize: "0.74rem", minHeight: 28, padding: "4px 10px" }}
                  onClick={() => setJsonText(JSON.stringify(preset.payload, null, 2))}
                >
                  {preset.label}
                </button>
              ))}
              <label
                className="tm3-button tm3-button--outline"
                style={{ fontSize: "0.74rem", minHeight: 28, padding: "4px 10px", cursor: "pointer" }}
              >
                Upload .json File
                <input type="file" accept=".json,application/json" onChange={handleJsonFileUpload} style={{ display: "none" }} />
              </label>
            </div>
          </div>
          <textarea
            rows={8}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='{"paperCode":"gate_ce_2025_s1","paperTitle":"GATE 2025 CE Shift 1","examFamily":"GATE","questions":[...]}'
            style={{ width: "100%", fontFamily: "monospace", fontSize: "0.78rem", padding: 10, borderRadius: 8 }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              disabled={ingesting}
              onClick={() => void handleRunDirectIngest()}
              style={{ fontSize: "0.78rem", minHeight: 34 }}
            >
              {ingesting ? "Ingesting to Supabase..." : "Send Payload to ingest-exam-paper"}
            </button>
          </div>
        </div>
      )}

      {/* Filter & Refresh Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`tm3-button ${statusFilter === "all" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 12px" }}
          >
            All Cloud Papers ({papers.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("draft")}
            className={`tm3-button ${statusFilter === "draft" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 12px" }}
          >
            Drafts Awaiting Review ({draftCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("published")}
            className={`tm3-button ${statusFilter === "published" ? "tm3-button--dark" : "tm3-button--outline"}`}
            style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 12px" }}
          >
            Published Live ({publishedCount})
          </button>
        </div>

        <button
          type="button"
          className="tm3-button tm3-button--outline"
          onClick={() => void refreshPapers()}
          disabled={loading}
          style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 12px" }}
        >
          <RefreshCw size={14} aria-hidden="true" /> {loading ? "Loading..." : "Refresh Queue"}
        </button>
      </div>

      {/* Paper List */}
      {filteredPapers.length === 0 ? (
        <div
          style={{
            padding: 20,
            borderRadius: 10,
            background: "var(--tm3-surface-muted)",
            border: "1px dashed var(--tm3-border)",
            fontSize: "0.84rem",
            color: "var(--tm3-text-soft)",
            textAlign: "center",
          }}
        >
          {loading
            ? "Loading Supabase exam_papers queue..."
            : "No Supabase papers in this filter yet. Upload a PDF through the n8n PYQ Form above or run a Direct JSON Import."}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {filteredPapers.map((paper) => {
            const isExpanded = expandedPaperId === paper.id;
            return (
              <article
                key={paper.id}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "var(--tm3-surface-muted)",
                  border: "1px solid var(--tm3-border)",
                  display: "grid",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ display: "grid", gap: 4, flex: "1 1 320px" }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <Badge tone={paper.isPublished ? "green" : "gold"}>
                        {paper.isPublished ? "Published Live" : "Draft · Pending Review"}
                      </Badge>
                      <Badge>{paper.examFamily}</Badge>
                      {paper.examYear && <Badge>{paper.examYear}</Badge>}
                      <Badge>{paper.questionCount} Qs</Badge>
                      {paper.unverifiedCount > 0 && (
                        <Badge tone="live">
                          <AlertTriangle size={12} aria-hidden="true" /> {paper.unverifiedCount} Unverified Answers
                        </Badge>
                      )}
                    </div>
                    <strong style={{ fontSize: "0.96rem", color: "var(--tm3-ink)" }}>{paper.paperTitle}</strong>
                    <span style={{ fontSize: "0.75rem", color: "var(--tm3-text-soft)" }}>
                      Code: <code>{paper.paperCode}</code> · Discipline: {paper.discipline} · {paper.durationMinutes} mins ·{" "}
                      {paper.totalMarks} marks
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      className="tm3-button tm3-button--outline"
                      style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 10px" }}
                      onClick={() => setExpandedPaperId(isExpanded ? null : paper.id)}
                    >
                      <Eye size={13} aria-hidden="true" /> {isExpanded ? "Hide Questions" : `Inspect (${paper.questions.length})`}
                    </button>
                    <button
                      type="button"
                      className={paper.isPublished ? "tm3-button tm3-button--outline" : "tm3-button tm3-button--dark"}
                      style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 12px" }}
                      onClick={() => void handleTogglePublish(paper)}
                    >
                      <CheckCircle2 size={13} aria-hidden="true" /> {paper.isPublished ? "Move to Draft" : "Approve & Publish"}
                    </button>
                    <button
                      type="button"
                      className="tm3-button tm3-button--outline"
                      aria-label={`Delete ${paper.paperTitle}`}
                      style={{ fontSize: "0.76rem", minHeight: 30, padding: "4px 10px", color: "var(--tm3-danger)" }}
                      onClick={() => setPendingDeletePaper(paper)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ display: "grid", gap: 10, borderTop: "1px solid var(--tm3-border)", paddingTop: 12 }}>
                    {paper.questions.map((q) => (
                      <div
                        key={q.id}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          background: "var(--tm3-surface)",
                          border: q.needsVerification ? "1px solid var(--tm3-danger)" : "1px solid var(--tm3-border)",
                          display: "grid",
                          gap: 6,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                            <Badge tone="blue">Q{q.questionNumber}</Badge>
                            <Badge>{q.questionType}</Badge>
                            <Badge>{q.topic}</Badge>
                            {q.needsVerification && <Badge tone="live">ANSWER NOT VERIFIED</Badge>}
                          </div>
                          <button
                            type="button"
                            className="tm3-button tm3-button--outline"
                            style={{ fontSize: "0.72rem", minHeight: 26, padding: "2px 10px" }}
                            onClick={() =>
                              editingQuestionId === q.id
                                ? (setEditingQuestionId(null), setEditDraft(null))
                                : startEditingQuestion(q)
                            }
                          >
                            <Pencil size={12} aria-hidden="true" /> {editingQuestionId === q.id ? "Close Edit" : "Edit Question"}
                          </button>
                        </div>
                        {editingQuestionId === q.id && editDraft ? (
                          <div
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              background: "var(--tm3-surface-muted)",
                              border: "1px solid var(--tm3-border-strong)",
                              display: "grid",
                              gap: 10,
                            }}
                          >
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                              <label className="tm3-field">
                                <span>Type</span>
                                <select
                                  value={editDraft.questionType}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      questionType: e.target.value as "MCQ" | "MSQ" | "NAT",
                                    })
                                  }
                                >
                                  <option value="MCQ">MCQ</option>
                                  <option value="MSQ">MSQ</option>
                                  <option value="NAT">NAT</option>
                                </select>
                              </label>
                              <label className="tm3-field">
                                <span>Topic</span>
                                <input
                                  value={editDraft.topic}
                                  onChange={(e) => setEditDraft({ ...editDraft, topic: e.target.value })}
                                />
                              </label>
                              <label className="tm3-field">
                                <span>Difficulty</span>
                                <select
                                  value={editDraft.difficulty}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      difficulty: e.target.value as "Foundational" | "Intermediate" | "Advanced",
                                    })
                                  }
                                >
                                  <option value="Foundational">Foundational</option>
                                  <option value="Intermediate">Intermediate</option>
                                  <option value="Advanced">Advanced</option>
                                </select>
                              </label>
                              <label className="tm3-field">
                                <span>Source Citation</span>
                                <input
                                  value={editDraft.sourceCitation}
                                  onChange={(e) => setEditDraft({ ...editDraft, sourceCitation: e.target.value })}
                                />
                              </label>
                            </div>

                            <label className="tm3-field">
                              <span>Question (Markdown + KaTeX `$...$`)</span>
                              <textarea
                                rows={3}
                                value={editDraft.questionMd}
                                onChange={(e) => setEditDraft({ ...editDraft, questionMd: e.target.value })}
                              />
                            </label>

                            {editDraft.questionType !== "NAT" ? (
                              <div style={{ display: "grid", gap: 8 }}>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
                                  {editDraft.options.map((optVal, optIdx) => (
                                    <label key={optIdx} className="tm3-field">
                                      <span>Option {String.fromCharCode(65 + optIdx)}</span>
                                      <input
                                        value={optVal}
                                        onChange={(e) => {
                                          const nextOpts = [...editDraft.options] as [string, string, string, string];
                                          nextOpts[optIdx] = e.target.value;
                                          setEditDraft({ ...editDraft, options: nextOpts });
                                        }}
                                      />
                                    </label>
                                  ))}
                                </div>
                                {editDraft.questionType === "MCQ" ? (
                                  <label className="tm3-field" style={{ maxWidth: 220 }}>
                                    <span>Correct Option</span>
                                    <select
                                      value={editDraft.correctIndex}
                                      onChange={(e) => setEditDraft({ ...editDraft, correctIndex: Number(e.target.value) })}
                                    >
                                      {[0, 1, 2, 3].map((i) => (
                                        <option key={i} value={i}>
                                          Option {String.fromCharCode(65 + i)}
                                        </option>
                                      ))}
                                    </select>
                                  </label>
                                ) : (
                                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", fontSize: "0.78rem" }}>
                                    <strong>Correct MSQ Options:</strong>
                                    {[0, 1, 2, 3].map((i) => {
                                      const checked = editDraft.correctIndices.includes(i);
                                      return (
                                        <label key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                                          <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => {
                                              const next = checked
                                                ? editDraft.correctIndices.filter((x) => x !== i)
                                                : [...editDraft.correctIndices, i].sort((a, b) => a - b);
                                              setEditDraft({ ...editDraft, correctIndices: next });
                                            }}
                                          />
                                          Option {String.fromCharCode(65 + i)}
                                        </label>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
                                <label className="tm3-field">
                                  <span>NAT Min</span>
                                  <input
                                    type="number"
                                    step="any"
                                    value={editDraft.natMin}
                                    onChange={(e) => setEditDraft({ ...editDraft, natMin: e.target.value })}
                                  />
                                </label>
                                <label className="tm3-field">
                                  <span>NAT Max</span>
                                  <input
                                    type="number"
                                    step="any"
                                    value={editDraft.natMax}
                                    onChange={(e) => setEditDraft({ ...editDraft, natMax: e.target.value })}
                                  />
                                </label>
                                <label className="tm3-field">
                                  <span>Unit (Optional)</span>
                                  <input
                                    value={editDraft.natUnit}
                                    onChange={(e) => setEditDraft({ ...editDraft, natUnit: e.target.value })}
                                  />
                                </label>
                              </div>
                            )}

                            <label className="tm3-field">
                              <span>Explanation / Official Key Proof</span>
                              <textarea
                                rows={2}
                                value={editDraft.explanationMd}
                                onChange={(e) => setEditDraft({ ...editDraft, explanationMd: e.target.value })}
                              />
                            </label>

                            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                              <button
                                type="button"
                                className="tm3-button tm3-button--outline"
                                style={{ fontSize: "0.74rem", minHeight: 30, padding: "4px 12px" }}
                                onClick={() => {
                                  setEditingQuestionId(null);
                                  setEditDraft(null);
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                className="tm3-button tm3-button--dark"
                                style={{ fontSize: "0.74rem", minHeight: 30, padding: "4px 14px" }}
                                disabled={savingQuestion}
                                onClick={() => void handleSaveEditedQuestion()}
                              >
                                {savingQuestion ? "Saving..." : "Save Question to Cloud"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                        <div style={{ fontSize: "0.86rem", color: "var(--tm3-ink)", lineHeight: 1.5 }}>
                          <MathText text={q.questionMd} />
                        </div>
                        {q.options.length > 0 && (
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 6, fontSize: "0.78rem" }}>
                            {q.options.map((opt, idx) => {
                              const isCorrect =
                                q.questionType === "MSQ"
                                  ? Boolean(q.correctIndices?.includes(idx))
                                  : idx === q.correctIndex;
                              return (
                                <div
                                  key={idx}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: 6,
                                    background: isCorrect ? "var(--tm3-primary-soft)" : "var(--tm3-surface-muted)",
                                    border: "1px solid var(--tm3-border)",
                                  }}
                                >
                                  <strong>{String.fromCharCode(65 + idx)}.</strong> <MathText text={opt} />
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {q.questionType === "NAT" && q.natRange && (
                          <div style={{ fontSize: "0.78rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
                            NAT Range: {q.natRange[0]} to {q.natRange[1]} {q.natUnit || ""}
                          </div>
                        )}
                        <div style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                          <strong>Explanation:</strong> <MathText text={q.explanationMd} />{" "}
                          {q.sourceCitation && <span>({q.sourceCitation})</span>}
                        </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
