import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Search,
  XCircle,
} from "lucide-react";
import { Badge, EmptyState } from "./Ui";
import { MathText } from "./MathText";
import {
  EXAM_QUESTIONS,
  EXAM_TRACKS,
  evaluateQuestionResponse,
  isQuestionAttempted,
  type ExamQuestion,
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
          padding: 18,
          borderRadius: 12,
          background: "var(--tm3-surface-muted)",
          border: "1px solid var(--tm3-border)",
          display: "grid",
          gap: 10,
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
          NAT (Numerical Answer Type): zero negative marking. Graded within official decimal tolerance.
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
          MSQ (Multiple Select Question): Select all correct statements. Zero partial or negative marking.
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
              gap: 14,
              padding: "13px 16px",
              borderRadius: 12,
              background: isSelected ? "var(--tm3-primary-soft)" : "var(--tm3-surface)",
              border: `2px solid ${isSelected ? "var(--tm3-primary-ink)" : "var(--tm3-border)"}`,
              cursor: disabled ? "default" : "pointer",
            }}
          >
            <input
              type={isMsq ? "checkbox" : "radio"}
              disabled={disabled}
              name={isMsq ? undefined : `q-opt-${question.id}`}
              checked={isSelected}
              onChange={() => (isMsq ? toggleMsq(optIdx) : onChange({ selectedIndex: optIdx }))}
              style={{ width: 18, height: 18 }}
            />
            <span style={{ fontWeight: 800, color: isSelected ? "var(--tm3-primary-ink)" : "var(--tm3-text-soft)", width: 22 }}>
              {String.fromCharCode(65 + optIdx)}.
            </span>
            <span style={{ fontSize: "0.94rem", color: "var(--tm3-ink)" }}>
              <MathText text={opt} />
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function PyqArchivePanel() {
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(EXAM_QUESTIONS.map((q) => q.year).filter(Boolean) as number[]))
      .sort((a, b) => b - a);
    return ["All", ...uniqueYears.map(String)];
  }, []);

  const filtered = useMemo(() => {
    return EXAM_QUESTIONS.filter((q) => {
      if (selectedTrack !== "all" && q.trackId !== selectedTrack) return false;
      if (selectedYear !== "All" && String(q.year || "") !== selectedYear) return false;
      const qType = q.questionType || "MCQ";
      if (selectedType !== "All" && qType !== selectedType) return false;
      if (query.trim()) {
        const hay = `${q.question} ${q.topic} ${q.source} ${q.trackName}`.toLowerCase();
        if (!hay.includes(query.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [selectedTrack, selectedYear, selectedType, query]);

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          padding: 16,
          borderRadius: 14,
          background: "var(--tm3-surface)",
          border: "1px solid var(--tm3-border)",
        }}
      >
        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Examination Track</span>
          <select value={selectedTrack} onChange={(e) => setSelectedTrack(e.target.value)}>
            <option value="all">All Papers ({EXAM_QUESTIONS.length} Qs)</option>
            {EXAM_TRACKS.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Exam Year</span>
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
            {years.map((y) => (
              <option key={y} value={y}>{y === "All" ? "All Years" : y}</option>
            ))}
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Question Format</span>
          <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
            <option value="All">All Types (MCQ / MSQ / NAT)</option>
            <option value="MCQ">MCQ (Single Choice)</option>
            <option value="MSQ">MSQ (Multiple Select)</option>
            <option value="NAT">NAT (Numerical Input)</option>
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Keyword / Topic</span>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
            <input
              type="text"
              placeholder="e.g. Eigenvalues, Shear, IS 456..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 30 }}
            />
          </div>
        </label>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
          Solved Past-Year Archive & Pattern Questions
        </h2>
        <span style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
          Showing {filtered.length} verified questions
        </span>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        {filtered.slice(0, 25).map((q, idx) => {
          const isOpen = Boolean(expandedSolutions[q.id]);
          const qType = q.questionType || "MCQ";
          return (
            <article
              key={q.id}
              style={{
                padding: 20,
                borderRadius: 14,
                background: "var(--tm3-surface)",
                border: "1px solid var(--tm3-border)",
                boxShadow: "var(--tm3-shadow-sm)",
                display: "grid",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <Badge tone="green">Q{idx + 1} · {qType}</Badge>
                  <Badge tone="gold">{q.source}{q.year ? ` (${q.year})` : ""}</Badge>
                  <Badge>{q.topic}</Badge>
                </div>
                <Badge tone="neutral">{q.difficulty}</Badge>
              </div>

              <div style={{ fontSize: "0.96rem", lineHeight: 1.65, color: "var(--tm3-ink)", fontWeight: 600 }}>
                <MathText text={q.question} />
              </div>

              {qType !== "NAT" && q.options.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8 }}>
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 8,
                        background: "var(--tm3-surface-muted)",
                        fontSize: "0.84rem",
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
                  style={{ fontSize: "0.8rem", minHeight: 36, padding: "6px 14px" }}
                  onClick={() => toggleSolution(q.id)}
                >
                  {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  {isOpen ? "Hide Official Solution" : "View Official Solution & Formula"}
                </button>
              </div>

              {isOpen && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: "var(--tm3-primary-soft)",
                    border: "1px solid var(--tm3-border-strong)",
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>
                    {qType === "NAT" && q.natRange
                      ? `Accepted Answer Range: ${q.natRange[0]} to ${q.natRange[1]} ${q.natUnit || ""}`
                      : qType === "MSQ"
                      ? `Correct Options: ${(q.correctIndices || [q.correctIndex]).map((i) => String.fromCharCode(65 + i)).join(", ")}`
                      : `Correct Answer: Option ${String.fromCharCode(65 + q.correctIndex)}`}
                  </div>
                  <div style={{ fontSize: "0.86rem", lineHeight: 1.6, color: "var(--tm3-ink)" }}>
                    <MathText text={q.explanation} />
                  </div>
                  {q.formulaOrSnippet && (
                    <div
                      style={{
                        padding: "8px 12px",
                        borderRadius: 8,
                        background: "var(--tm3-surface)",
                        border: "1px solid var(--tm3-border)",
                        color: "var(--tm3-primary-ink)",
                        fontSize: "0.88rem",
                      }}
                    >
                      <MathText text={`$$${q.formulaOrSnippet}$$`} />
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}

        {filtered.length === 0 && (
          <EmptyState icon="search" title="No archive questions matched" description="Adjust exam track, year, or format filters." />
        )}
      </div>
    </div>
  );
}

export function TopicTutorPanel() {
  const [selectedTrack, setSelectedTrack] = useState<string>(EXAM_TRACKS[0]?.id || "gate_general");
  const [selectedTopic, setSelectedTopic] = useState<string>("All");
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState<UserQuestionResponse | undefined>(undefined);
  const [checked, setChecked] = useState(false);

  const trackQuestions = useMemo(() => {
    return EXAM_QUESTIONS.filter((q) => q.trackId === selectedTrack);
  }, [selectedTrack]);

  const topics = useMemo(() => {
    return ["All", ...Array.from(new Set(trackQuestions.map((q) => q.topic)))];
  }, [trackQuestions]);

  const questions = useMemo(() => {
    return selectedTopic === "All"
      ? trackQuestions
      : trackQuestions.filter((q) => q.topic === selectedTopic);
  }, [trackQuestions, selectedTopic]);

  const current = questions[index] || questions[0];

  const selectQuestion = (nextIdx: number) => {
    setIndex(nextIdx);
    setResponse(undefined);
    setChecked(false);
  };

  if (!current) {
    return <EmptyState icon="book" title="No questions in this topic" description="Select another exam track or topic." />;
  }

  const evaluation = evaluateQuestionResponse(current, response);
  const attempted = isQuestionAttempted(current, response);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12,
          padding: 16,
          borderRadius: 14,
          background: "var(--tm3-surface)",
          border: "1px solid var(--tm3-border)",
        }}
      >
        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Subject / Exam Paper</span>
          <select
            value={selectedTrack}
            onChange={(e) => {
              setSelectedTrack(e.target.value);
              setSelectedTopic("All");
              selectQuestion(0);
            }}
          >
            {EXAM_TRACKS.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </label>

        <label className="tm3-field" style={{ margin: 0 }}>
          <span>Topic Focus</span>
          <select
            value={selectedTopic}
            onChange={(e) => {
              setSelectedTopic(e.target.value);
              selectQuestion(0);
            }}
          >
            {topics.map((top) => (
              <option key={top} value={top}>{top === "All" ? "All Topics" : top}</option>
            ))}
          </select>
        </label>
      </div>

      <article
        style={{
          padding: 24,
          borderRadius: 16,
          background: "var(--tm3-surface)",
          border: "1px solid var(--tm3-border)",
          boxShadow: "var(--tm3-shadow-sm)",
          display: "grid",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Badge tone="green">
              <BookOpen size={12} style={{ marginRight: 4, verticalAlign: -1 }} />
              Tutor Drill {index + 1} of {questions.length}
            </Badge>
            <Badge tone="gold">{current.questionType || "MCQ"}</Badge>
            <Badge>{current.topic}</Badge>
          </div>
          <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)", fontWeight: 700 }}>
            Source: {current.source}
          </span>
        </div>

        <div style={{ fontSize: "1.04rem", lineHeight: 1.65, color: "var(--tm3-ink)", fontWeight: 600 }}>
          <MathText text={current.question} />
        </div>

        <QuestionResponseInput
          question={current}
          response={response}
          disabled={checked}
          onChange={(next) => setResponse(next)}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              disabled={!attempted && !checked}
              onClick={() => setChecked((v) => !v)}
            >
              {checked ? <EyeOff size={15} /> : <Eye size={15} />}
              {checked ? "Hide Verification" : "Verify Answer & Show Derivation"}
            </button>
            <button
              type="button"
              className="tm3-button tm3-button--outline"
              onClick={() => selectQuestion(index)}
            >
              Reset Question
            </button>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="tm3-button tm3-button--outline"
              disabled={index === 0}
              onClick={() => selectQuestion(index - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              disabled={index >= questions.length - 1}
              onClick={() => selectQuestion(index + 1)}
            >
              Next Question
            </button>
          </div>
        </div>

        {checked && (
          <div
            role="status"
            style={{
              padding: 18,
              borderRadius: 14,
              background: evaluation.isCorrect ? "var(--tm3-primary-soft)" : "var(--tm3-danger-soft)",
              border: "1px solid var(--tm3-border-strong)",
              display: "grid",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, color: evaluation.isCorrect ? "var(--tm3-primary-ink)" : "var(--tm3-danger)" }}>
              {evaluation.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>
                {evaluation.isCorrect
                  ? "Correct Solution"
                  : current.questionType === "NAT" && current.natRange
                  ? `Outside accepted range (${current.natRange[0]} to ${current.natRange[1]} ${current.natUnit || ""})`
                  : current.questionType === "MSQ"
                  ? `Expected Options: ${(current.correctIndices || [current.correctIndex]).map((i) => String.fromCharCode(65 + i)).join(", ")}`
                  : `Incorrect — Correct Option: ${String.fromCharCode(65 + current.correctIndex)}`}
              </span>
            </div>
            <div style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "var(--tm3-ink)" }}>
              <MathText text={current.explanation} />
            </div>
            {current.formulaOrSnippet && (
              <div style={{ padding: "8px 12px", borderRadius: 8, background: "var(--tm3-surface)", color: "var(--tm3-primary-ink)" }}>
                <MathText text={`$$${current.formulaOrSnippet}$$`} />
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
