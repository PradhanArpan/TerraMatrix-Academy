import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Play,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge, EmptyState } from "./Ui";
import { MathText } from "./MathText";
import {
  EXAM_QUESTIONS,
  evaluateQuestionResponse,
  isQuestionAttempted,
  loadExamQuestions,
  loadExamTracks,
  type ExamQuestion,
  type ExamTrack,
  type UserQuestionResponse,
} from "../lib/examBankData";

export function QuestionResponseInput({
  question,
  response,
  onChange,
  disabled = false,
}: {
  question: ExamQuestion;
  response?: UserQuestionResponse;
  onChange: (next: UserQuestionResponse) => void;
  disabled?: boolean;
}) {
  const qType = question.questionType || "MCQ";

  if (qType === "NAT") {
    return (
      <div
        style={{
          padding: 16,
          borderRadius: 10,
          background: "var(--tm3-surface-muted)",
          border: "1px solid var(--tm3-border)",
          display: "grid",
          gap: 8,
          maxWidth: 420,
        }}
      >
        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Numerical Answer {question.natUnit ? `(${question.natUnit})` : ""}</span>
          <input
            type="number"
            step="any"
            disabled={disabled}
            value={response?.natValue ?? ""}
            onChange={(e) => onChange({ natValue: e.target.value })}
            placeholder="Enter exact numerical value"
            style={{ fontFamily: "monospace", fontSize: "1rem", fontWeight: 700 }}
          />
        </label>
        <small style={{ fontSize: "0.74rem", color: "var(--tm3-text-soft)" }}>
          NAT (Numerical Answer Type): zero negative marking; evaluated within official tolerance.
        </small>
      </div>
    );
  }

  const isMsq = qType === "MSQ";
  const picked = response?.selectedIndices || [];
  const toggleMsq = (optIdx: number) => {
    if (disabled) return;
    const next = picked.includes(optIdx) ? picked.filter((i) => i !== optIdx) : [...picked, optIdx];
    onChange({ selectedIndices: next });
  };

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {isMsq && (
        <small style={{ fontSize: "0.75rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
          MSQ (Multiple Select): select all correct statements. Zero negative marking.
        </small>
      )}
      {question.options.map((opt, optIdx) => {
        const isSelected = isMsq ? picked.includes(optIdx) : response?.selectedIndex === optIdx;
        return (
          <label
            key={optIdx}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 15px",
              borderRadius: 10,
              background: isSelected ? "var(--tm3-primary-soft)" : "var(--tm3-surface)",
              border: `1.5px solid ${isSelected ? "var(--tm3-primary-ink)" : "var(--tm3-border)"}`,
              cursor: disabled ? "default" : "pointer",
            }}
          >
            <input
              type={isMsq ? "checkbox" : "radio"}
              disabled={disabled}
              name={isMsq ? undefined : `q-opt-${question.id}`}
              checked={isSelected}
              onChange={() => (isMsq ? toggleMsq(optIdx) : onChange({ selectedIndex: optIdx }))}
              style={{ width: 17, height: 17 }}
            />
            <span style={{ fontWeight: 800, color: isSelected ? "var(--tm3-primary-ink)" : "var(--tm3-text-soft)", width: 22 }}>
              {String.fromCharCode(65 + optIdx)}.
            </span>
            <span style={{ fontSize: "0.93rem", color: "var(--tm3-ink)" }}>
              <MathText text={opt} />
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function FullPaperViewer({
  track,
  questionsOverride,
  previewLimit,
  onBack,
  onLaunchTimedCbt,
}: {
  track: ExamTrack;
  questionsOverride?: ExamQuestion[];
  previewLimit?: number;
  onBack: () => void;
  onLaunchTimedCbt: (track: ExamTrack) => void;
}) {
  const allTrackQuestions = useMemo(
    () => (questionsOverride && questionsOverride.length > 0 ? questionsOverride : loadExamQuestions(track.id)),
    [track.id, questionsOverride]
  );
  const questions = previewLimit && previewLimit > 0 ? allTrackQuestions.slice(0, previewLimit) : allTrackQuestions;
  const hiddenCount = Math.max(0, allTrackQuestions.length - questions.length);
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const toggleSingle = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="tm3-paper-sheet">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "grid", gap: 6 }}>
            <button
              type="button"
              onClick={onBack}
              className="tm3-button tm3-button--ghost"
              style={{ justifyContent: "flex-start", paddingInline: 0, minHeight: 28, fontSize: "0.82rem" }}
            >
              <ArrowLeft size={15} aria-hidden="true" /> Back to Question Papers & Sets
            </button>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Badge tone="green">{track.headCategory}</Badge>
              <Badge tone="gold">{questions.length} Full Questions</Badge>
              <Badge>{track.durationMinutes} Mins Recommended</Badge>
            </div>
            <h2 style={{ margin: 0, fontSize: "1.32rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
              {track.name}
            </h2>
            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--tm3-text-soft)", maxWidth: 740 }}>
              {track.description}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="tm3-button tm3-button--outline"
              style={{ minHeight: 38, padding: "8px 14px", fontSize: "0.82rem" }}
              onClick={() => {
                const next = !showAllSolutions;
                setShowAllSolutions(next);
                setOpenSolutions({});
              }}
            >
              {showAllSolutions ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
              {showAllSolutions ? "Hide All Solutions" : "Show All Solutions"}
            </button>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              style={{ minHeight: 38, padding: "8px 16px", fontSize: "0.82rem" }}
              onClick={() => onLaunchTimedCbt(track)}
            >
              <Play size={14} fill="currentColor" aria-hidden="true" /> Attempt Timed CBT
            </button>
          </div>
        </div>
      </div>

      {questions.map((q, idx) => {
        const qType = q.questionType || "MCQ";
        const isOpen = showAllSolutions || Boolean(openSolutions[q.id]);
        return (
          <article key={q.id} className="tm3-paper-sheet" style={{ gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", borderBottom: "1px solid var(--tm3-border)", paddingBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <strong style={{ fontSize: "0.95rem", color: "var(--tm3-primary-ink)" }}>Question {idx + 1}</strong>
                <Badge tone="green">{qType}</Badge>
                <Badge>{q.topic}</Badge>
                {q.source && (
                  <span style={{ fontSize: "0.75rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
                    {q.source}{q.year ? ` (${q.year})` : ""}
                  </span>
                )}
              </div>
              <span style={{ fontSize: "0.74rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
                {qType === "MCQ" ? "+1.00 / -0.33" : "+1.00 / 0 neg"} · {q.difficulty}
              </span>
            </div>

            <div style={{ fontSize: "0.98rem", lineHeight: 1.65, color: "var(--tm3-ink)", fontWeight: 600 }}>
              <MathText text={q.question} />
            </div>

            {qType !== "NAT" && q.options.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 8 }}>
                {q.options.map((opt, optIdx) => (
                  <div
                    key={optIdx}
                    style={{
                      padding: "9px 12px",
                      borderRadius: 8,
                      background: "var(--tm3-surface-muted)",
                      border: "1px solid var(--tm3-border)",
                      fontSize: "0.86rem",
                      color: "var(--tm3-ink)",
                    }}
                  >
                    <strong>{String.fromCharCode(65 + optIdx)}.</strong> <MathText text={opt} />
                  </div>
                ))}
              </div>
            )}

            <div>
              <button
                type="button"
                className="tm3-button tm3-button--outline"
                style={{ minHeight: 34, padding: "6px 12px", fontSize: "0.78rem" }}
                onClick={() => toggleSingle(q.id)}
              >
                <FileText size={14} aria-hidden="true" />
                {isOpen ? "Hide Solution" : "View Solution & Formula"}
              </button>
            </div>

            {isOpen && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: "var(--tm3-primary-soft)",
                  border: "1px solid var(--tm3-border-strong)",
                  display: "grid",
                  gap: 8,
                }}
              >
                <strong style={{ fontSize: "0.84rem", color: "var(--tm3-primary-ink)" }}>
                  {qType === "NAT" && q.natRange
                    ? `Accepted Range: ${q.natRange[0]} to ${q.natRange[1]} ${q.natUnit || ""}`
                    : qType === "MSQ"
                    ? `Correct Options: ${(q.correctIndices || [q.correctIndex]).map((i) => String.fromCharCode(65 + i)).join(", ")}`
                    : `Correct Answer: Option ${String.fromCharCode(65 + q.correctIndex)}`}
                </strong>
                <div style={{ fontSize: "0.85rem", lineHeight: 1.6, color: "var(--tm3-ink)" }}>
                  <MathText text={q.explanation} />
                </div>
                {q.formulaOrSnippet && (
                  <div style={{ padding: "8px 12px", borderRadius: 8, background: "var(--tm3-surface)", color: "var(--tm3-primary-ink)" }}>
                    <MathText text={`$$${q.formulaOrSnippet}$$`} />
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
      {hiddenCount > 0 && (
        <div
          className="tm3-paper-sheet"
          style={{
            background: "var(--tm3-primary-soft)",
            border: "1px solid var(--tm3-border-strong)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <strong style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--tm3-ink)" }}>
              <Lock size={15} aria-hidden="true" /> {hiddenCount} more solved {hiddenCount === 1 ? "question" : "questions"} in this set
            </strong>
            <span style={{ fontSize: "0.82rem", color: "var(--tm3-text-soft)" }}>
              Create a free Learner account with your email to read every question and unlock 50-question comprehensive mock papers.
            </span>
          </div>
          <Link to="/student-login?mode=free" className="tm3-button tm3-button--dark" style={{ minHeight: 38, padding: "6px 14px", fontSize: "0.82rem" }}>
            <Sparkles size={14} aria-hidden="true" /> Sign in Free to Unlock All
          </Link>
        </div>
      )}
    </div>
  );
}

const PAGE_SIZE = 10;

export function TopicQuestionBankPanel({
  tracks: tracksProp,
  questions: questionsProp,
}: {
  tracks?: ExamTrack[];
  questions?: ExamQuestion[];
} = {}) {
  const defaultTracks = useMemo(() => loadExamTracks(), []);
  const tracks = tracksProp && tracksProp.length > 0 ? tracksProp : defaultTracks;
  const allQuestions = questionsProp && questionsProp.length > 0 ? questionsProp : EXAM_QUESTIONS;
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [selectedFormat, setSelectedFormat] = useState<string>("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [responses, setResponses] = useState<Record<string, UserQuestionResponse>>({});
  const [verifiedMap, setVerifiedMap] = useState<Record<string, boolean>>({});

  const availableTopics = useMemo(() => {
    const pool = selectedTrack === "all" ? allQuestions : allQuestions.filter((q) => q.trackId === selectedTrack);
    return ["All", ...Array.from(new Set(pool.map((q) => q.topic))).sort((a, b) => a.localeCompare(b))];
  }, [selectedTrack, allQuestions]);

  const filtered = useMemo(() => {
    return allQuestions.filter((q) => {
      if (selectedTrack !== "all" && q.trackId !== selectedTrack) return false;
      if (selectedTopic !== "All" && q.topic !== selectedTopic) return false;
      const qType = q.questionType || "MCQ";
      if (selectedFormat !== "All" && qType !== selectedFormat) return false;
      if (selectedDifficulty !== "All" && q.difficulty !== selectedDifficulty) return false;
      if (query.trim()) {
        const hay = `${q.question} ${q.topic} ${q.source} ${q.trackName}`.toLowerCase();
        if (!hay.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [allQuestions, selectedTrack, selectedTopic, selectedFormat, selectedDifficulty, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: 10,
          padding: 16,
          borderRadius: 12,
          background: "var(--tm3-surface)",
          border: "1px solid var(--tm3-border)",
        }}
      >
        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Subject / Track</span>
          <select
            value={selectedTrack}
            onChange={(e) => {
              setSelectedTrack(e.target.value);
              setSelectedTopic("All");
              setPage(1);
            }}
          >
            <option value="all">All Subjects ({allQuestions.length} Verified Qs)</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>{t.name} ({t.totalQuestions})</option>
            ))}
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Topic</span>
          <select value={selectedTopic} onChange={(e) => { setSelectedTopic(e.target.value); setPage(1); }}>
            {availableTopics.map((top) => (
              <option key={top} value={top}>{top === "All" ? "All Topics" : top}</option>
            ))}
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Format</span>
          <select value={selectedFormat} onChange={(e) => { setSelectedFormat(e.target.value); setPage(1); }}>
            <option value="All">All (MCQ / MSQ / NAT)</option>
            <option value="MCQ">MCQ (Single Choice)</option>
            <option value="MSQ">MSQ (Multiple Select)</option>
            <option value="NAT">NAT (Numerical)</option>
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Difficulty</span>
          <select value={selectedDifficulty} onChange={(e) => { setSelectedDifficulty(e.target.value); setPage(1); }}>
            <option value="All">All Levels</option>
            <option value="Foundational">Foundational</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Keyword Search</span>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
            <input
              type="text"
              value={query}
              placeholder="Search question, formula, code..."
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              style={{ paddingLeft: 30 }}
            />
          </div>
        </label>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--tm3-ink)" }}>
          Showing {slice.length} of {filtered.length} questions (Page {safePage} / {totalPages})
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            className="tm3-button tm3-button--outline"
            style={{ minHeight: 34, padding: "5px 12px", fontSize: "0.78rem" }}
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={14} aria-hidden="true" /> Prev
          </button>
          <button
            type="button"
            className="tm3-button tm3-button--outline"
            style={{ minHeight: 34, padding: "5px 12px", fontSize: "0.78rem" }}
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {slice.map((q, idx) => {
        const res = responses[q.id];
        const isChecked = Boolean(verifiedMap[q.id]);
        const attempted = isQuestionAttempted(q, res);
        const evalRes = evaluateQuestionResponse(q, res);
        const qNum = (safePage - 1) * PAGE_SIZE + idx + 1;

        return (
          <article key={q.id} className="tm3-paper-sheet" style={{ gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <strong style={{ color: "var(--tm3-primary-ink)", fontSize: "0.92rem" }}>Q{qNum}</strong>
                <Badge tone="green">{q.questionType || "MCQ"}</Badge>
                <Badge>{q.topic}</Badge>
                {q.source && <Badge tone="gold">{q.source}</Badge>}
              </div>
              <span style={{ fontSize: "0.74rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
                {q.difficulty}
              </span>
            </div>

            <div style={{ fontSize: "0.98rem", lineHeight: 1.65, color: "var(--tm3-ink)", fontWeight: 600 }}>
              <MathText text={q.question} />
            </div>

            <QuestionResponseInput
              question={q}
              response={res}
              disabled={isChecked}
              onChange={(next) => setResponses((prev) => ({ ...prev, [q.id]: next }))}
            />

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="tm3-button tm3-button--dark"
                style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.8rem" }}
                onClick={() => setVerifiedMap((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              >
                {isChecked ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                {isChecked ? "Hide Derivation" : attempted ? "Verify Answer & Show Derivation" : "Show Answer & Derivation"}
              </button>
              {isChecked && (
                <button
                  type="button"
                  className="tm3-button tm3-button--outline"
                  style={{ minHeight: 36, padding: "6px 12px", fontSize: "0.8rem" }}
                  onClick={() => {
                    setResponses((prev) => {
                      const next = { ...prev };
                      delete next[q.id];
                      return next;
                    });
                    setVerifiedMap((prev) => ({ ...prev, [q.id]: false }));
                  }}
                >
                  Clear & Retry
                </button>
              )}
            </div>

            {isChecked && (
              <div
                role="status"
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: !attempted || evalRes.isCorrect ? "var(--tm3-primary-soft)" : "var(--tm3-danger-soft)",
                  border: "1px solid var(--tm3-border-strong)",
                  display: "grid",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800, color: !attempted || evalRes.isCorrect ? "var(--tm3-primary-ink)" : "var(--tm3-danger)" }}>
                  {!attempted || evalRes.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  <span>
                    {q.questionType === "NAT" && q.natRange
                      ? `Accepted Range: ${q.natRange[0]} to ${q.natRange[1]} ${q.natUnit || ""}`
                      : q.questionType === "MSQ"
                      ? `Correct Options: ${(q.correctIndices || [q.correctIndex]).map((i) => String.fromCharCode(65 + i)).join(", ")}`
                      : `Correct Answer: Option ${String.fromCharCode(65 + q.correctIndex)}`}
                  </span>
                </div>
                <div style={{ fontSize: "0.86rem", lineHeight: 1.6, color: "var(--tm3-ink)" }}>
                  <MathText text={q.explanation} />
                </div>
                {q.formulaOrSnippet && (
                  <div style={{ padding: "8px 12px", borderRadius: 8, background: "var(--tm3-surface)", color: "var(--tm3-primary-ink)" }}>
                    <MathText text={`$$${q.formulaOrSnippet}$$`} />
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}

      {slice.length === 0 && (
        <EmptyState icon="search" title="No questions matched" description="Broaden your filters or search keyword." />
      )}
    </div>
  );
}

export function TrackSpecList({
  tracks,
  onReadPaper,
  onStartCbt,
}: {
  tracks: ExamTrack[];
  onReadPaper: (track: ExamTrack) => void;
  onStartCbt: (track: ExamTrack) => void;
}) {
  if (tracks.length === 0) {
    return <EmptyState icon="search" title="No papers matched" description="Choose another examination family or search keyword." />;
  }

  return (
    <div className="tm3-opp-list">
      {tracks.map((track) => (
        <article key={track.id} className="tm3-paper-row">
          <div className="tm3-opp-row__main">
            <div className="tm3-opp-row__top">
              <Badge tone="green">{track.headCategory}</Badge>
              <Badge>{track.discipline}</Badge>
            </div>
            <h3 className="tm3-opp-row__title">{track.name}</h3>
            <p className="tm3-opp-row__desc">{track.description}</p>
            <div className="tm3-opp-row__meta">
              {track.topics.slice(0, 4).map((t) => (
                <span key={t}>· {t}</span>
              ))}
            </div>
          </div>

          <div className="tm3-opp-row__col">
            <span className="tm3-opp-row__label">Verified Bank</span>
            <strong style={{ color: "var(--tm3-primary-ink)" }}>{track.totalQuestions} Questions</strong>
          </div>

          <div className="tm3-opp-row__col">
            <span className="tm3-opp-row__label">Timed Format</span>
            <strong style={{ color: "var(--tm3-ink)" }}>
              <Clock size={12} style={{ marginRight: 4, verticalAlign: -1 }} aria-hidden="true" />
              {track.durationMinutes} Mins
            </strong>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="tm3-button tm3-button--outline"
              style={{ fontSize: "0.78rem", padding: "7px 12px", minHeight: 34, whiteSpace: "nowrap" }}
              onClick={() => onReadPaper(track)}
            >
              <FileText size={13} aria-hidden="true" /> Read Full Paper
            </button>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              style={{ fontSize: "0.78rem", padding: "7px 12px", minHeight: 34, whiteSpace: "nowrap" }}
              onClick={() => onStartCbt(track)}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" /> Timed CBT
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
