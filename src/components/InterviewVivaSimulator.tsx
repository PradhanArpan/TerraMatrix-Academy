import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { Badge } from "./Ui";
import {
  INTERVIEW_SCENARIOS,
  type InterviewPanelType,
  type InterviewScenario,
} from "../lib/interviewSimulatorData";

const PANEL_FILTERS: Array<"All Panels" | InterviewPanelType> = [
  "All Panels",
  "M.Tech / PhD Viva",
  "PSU Technical Panel (ISRO / BARC / IOCL / NTPC)",
  "Core Engineering & Computational Placement",
];

export function InterviewVivaSimulator() {
  const [panelFilter, setPanelFilter] = useState<"All Panels" | InterviewPanelType>("All Panels");
  const [selectedId, setSelectedId] = useState<string>(INTERVIEW_SCENARIOS[0].id);
  const [draftAnswer, setDraftAnswer] = useState("");
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(INTERVIEW_SCENARIOS[0].prepSeconds);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("terramatrix_viva_completed") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const visibleScenarios = useMemo(() => {
    return panelFilter === "All Panels"
      ? INTERVIEW_SCENARIOS
      : INTERVIEW_SCENARIOS.filter((s) => s.panelType === panelFilter);
  }, [panelFilter]);

  const activeScenario: InterviewScenario = useMemo(() => {
    return (
      visibleScenarios.find((s) => s.id === selectedId) ||
      visibleScenarios[0] ||
      INTERVIEW_SCENARIOS[0]
    );
  }, [visibleScenarios, selectedId]);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(activeScenario.prepSeconds);
    setShowModelAnswer(false);
    setDraftAnswer("");
    setCheckedCriteria({});
  }, [activeScenario.id, activeScenario.prepSeconds]);

  useEffect(() => {
    if (!timerRunning) return;
    const handle = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(handle);
  }, [timerRunning]);

  const toggleCriterion = (idx: number) => {
    const key = `${activeScenario.id}-${idx}`;
    setCheckedCriteria((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checkedCount = activeScenario.rubricChecklist.filter(
    (_, idx) => checkedCriteria[`${activeScenario.id}-${idx}`]
  ).length;

  const markPractised = () => {
    if (completedIds.includes(activeScenario.id)) return;
    const next = [...completedIds, activeScenario.id];
    setCompletedIds(next);
    try {
      localStorage.setItem("terramatrix_viva_completed", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      {/* Panel type filter row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {PANEL_FILTERS.map((panel) => (
            <button
              key={panel}
              type="button"
              className={`tm3-button ${panelFilter === panel ? "tm3-button--dark" : "tm3-button--outline"}`}
              style={{ fontSize: "0.78rem", padding: "6px 14px", minHeight: 34 }}
              onClick={() => setPanelFilter(panel)}
            >
              {panel}
            </button>
          ))}
        </div>
        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
          {completedIds.length}/{INTERVIEW_SCENARIOS.length} viva scenarios practised
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, alignItems: "start" }}>
        {/* Left: Scenario list */}
        <div
          style={{
            display: "grid",
            gap: 8,
            background: "var(--tm3-surface)",
            padding: 16,
            borderRadius: 16,
            border: "1px solid var(--tm3-border)",
          }}
        >
          <div className="tm3-eyebrow" style={{ marginBottom: 4 }}>
            Oral Viva & Technical Board Prompts
          </div>
          {visibleScenarios.map((scenario) => {
            const isSelected = scenario.id === activeScenario.id;
            const isDone = completedIds.includes(scenario.id);
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setSelectedId(scenario.id)}
                className={`tm3-button ${isSelected ? "tm3-button--dark" : "tm3-button--ghost"}`}
                style={{
                  justifyContent: "space-between",
                  textAlign: "left",
                  padding: "12px 14px",
                  minHeight: "auto",
                  borderRadius: 12,
                  border: isSelected ? undefined : "1px solid var(--tm3-border)",
                }}
              >
                <div style={{ display: "grid", gap: 3 }}>
                  <span style={{ fontSize: "0.7rem", opacity: 0.82 }}>{scenario.discipline}</span>
                  <strong style={{ fontSize: "0.86rem", lineHeight: 1.3 }}>{scenario.title}</strong>
                </div>
                {isDone ? (
                  <CheckCircle2 size={16} aria-label="Practised" />
                ) : (
                  <ArrowRight size={15} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Active simulator console */}
        <article
          style={{
            gridColumn: "span 2",
            background: "var(--tm3-surface)",
            border: "1px solid var(--tm3-border)",
            borderRadius: 16,
            padding: 24,
            display: "grid",
            gap: 18,
            boxShadow: "var(--tm3-shadow-sm)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <Badge tone="green">{activeScenario.panelType}</Badge>
                <Badge tone="gold">{activeScenario.difficulty}</Badge>
                <Badge>{activeScenario.referenceStandards}</Badge>
              </div>
              <h2 style={{ margin: 0, fontSize: "1.28rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                {activeScenario.title}
              </h2>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: secondsLeft === 0 ? "var(--tm3-danger-soft)" : "var(--tm3-surface-muted)",
                  border: "1px solid var(--tm3-border)",
                  fontFamily: "monospace",
                  fontWeight: 800,
                  color: secondsLeft === 0 ? "var(--tm3-danger)" : "var(--tm3-ink)",
                }}
              >
                <Clock size={15} aria-hidden="true" /> {formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                className="tm3-button tm3-button--outline"
                style={{ minHeight: 36, padding: "6px 12px", fontSize: "0.78rem" }}
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                {timerRunning ? "Pause" : "Start Timer"}
              </button>
              <button
                type="button"
                className="tm3-button tm3-button--ghost"
                style={{ minHeight: 36, padding: "6px 10px" }}
                aria-label="Reset prep timer"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(activeScenario.prepSeconds);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background: "var(--tm3-primary-soft)",
              border: "1px solid var(--tm3-border-strong)",
            }}
          >
            <div style={{ fontSize: "0.74rem", fontWeight: 800, textTransform: "uppercase", color: "var(--tm3-primary-ink)", marginBottom: 6 }}>
              Panel Prompt
            </div>
            <p style={{ margin: "0 0 8px", fontSize: "0.98rem", lineHeight: 1.6, fontWeight: 600, color: "var(--tm3-ink)" }}>
              {activeScenario.prompt}
            </p>
            <small style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)" }}>
              <strong>Examiner cue:</strong> {activeScenario.contextHint}
            </small>
          </div>

          <label className="tm3-field" style={{ margin: 0 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <MessageSquareText size={15} aria-hidden="true" /> Structure your oral response / blackboard outline
            </span>
            <textarea
              rows={4}
              value={draftAnswer}
              onChange={(e) => setDraftAnswer(e.target.value)}
              placeholder="Outline your governing equation, code criteria, failure mechanism, and field checks before checking the examiner answer..."
            />
          </label>

          {/* Self-Evaluation Rubric */}
          <div style={{ padding: 16, borderRadius: 12, background: "var(--tm3-surface-muted)", border: "1px solid var(--tm3-border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: "0.86rem", color: "var(--tm3-ink)" }}>
                Self-Evaluation Rubric ({checkedCount}/{activeScenario.rubricChecklist.length} covered)
              </strong>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {activeScenario.rubricChecklist.map((criterion, idx) => {
                const key = `${activeScenario.id}-${idx}`;
                return (
                  <label
                    key={key}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      fontSize: "0.84rem",
                      color: "var(--tm3-ink)",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedCriteria[key])}
                      onChange={() => toggleCriterion(idx)}
                      style={{ marginTop: 3, width: 16, height: 16 }}
                    />
                    <span>{criterion}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="tm3-button tm3-button--dark"
              onClick={() => {
                setShowModelAnswer((v) => !v);
                markPractised();
              }}
            >
              {showModelAnswer ? <EyeOff size={16} /> : <Eye size={16} />}
              {showModelAnswer ? "Hide Examiner Model Response" : "Reveal Examiner Model Response"}
            </button>
            <button
              type="button"
              className="tm3-button tm3-button--outline"
              onClick={markPractised}
            >
              <Award size={16} /> {completedIds.includes(activeScenario.id) ? "Recorded as Practised" : "Mark Scenario Practised"}
            </button>
          </div>

          {showModelAnswer && (
            <div
              style={{
                padding: 18,
                borderRadius: 14,
                background: "var(--tm3-surface-muted)",
                border: "1px solid var(--tm3-border-strong)",
                display: "grid",
                gap: 14,
              }}
            >
              <div>
                <strong style={{ fontSize: "0.88rem", color: "var(--tm3-primary-ink)", display: "block", marginBottom: 8 }}>
                  Senior Panel Model Response
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6, fontSize: "0.85rem", color: "var(--tm3-ink)", lineHeight: 1.55 }}>
                  {activeScenario.modelAnswerPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
              <div style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 12 }}>
                <strong style={{ fontSize: "0.84rem", color: "var(--tm3-ink)", display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <HelpCircle size={15} aria-hidden="true" /> Likely Panel Cross-Questions
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4, fontSize: "0.82rem", color: "var(--tm3-text-soft)" }}>
                  {activeScenario.examinerFollowUps.map((fq, i) => (
                    <li key={i}>{fq}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
