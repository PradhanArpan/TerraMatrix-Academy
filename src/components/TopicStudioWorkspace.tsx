import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Layers,
  MessageSquareText,
  Network,
  RotateCw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "./Ui";
import { MathText } from "./MathText";
import {
  buildLocalGroundedReply,
  extractPackContextSnippets,
  type StudioDiagramNode,
  type TopicStudioPack,
} from "../lib/topicStudioData";
import { askKnowledgeTutor } from "../lib/appsScriptApi";

type StudioTab = "brief" | "visual" | "formulas" | "recall" | "tutor";

type ChatTurn = {
  role: "user" | "assistant";
  text: string;
  citations?: string[];
  modeLabel?: string;
};

export function TopicStudioWorkspace({
  packs,
  selectedSlug,
  onSelectSlug,
}: {
  packs: TopicStudioPack[];
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
}) {
  const activePack = useMemo(
    () => packs.find((p) => p.slug === selectedSlug) || packs[0],
    [packs, selectedSlug]
  );

  const [studioTab, setStudioTab] = useState<StudioTab>("brief");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    activePack?.diagramNodes[0]?.id || ""
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [copiedCode, setCopiedCode] = useState(false);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);

  useEffect(() => {
    setSelectedNodeId(activePack?.diagramNodes[0]?.id || "");
    setCardIndex(0);
    setFlipped(false);
    setQuizAnswers({});
    setChatHistory([
      {
        role: "assistant",
        text: `Ask any conceptual or exam-oriented question about "${activePack?.title}". Answers stay grounded strictly in: ${activePack?.sources.join(", ")}.`,
        citations: activePack?.sources || [],
        modeLabel: "Grounded Studio Tutor",
      },
    ]);
  }, [activePack]);

  if (!activePack) return null;

  const activeNode: StudioDiagramNode | undefined =
    activePack.diagramNodes.find((n) => n.id === selectedNodeId) || activePack.diagramNodes[0];

  const currentCard = activePack.flashcards[cardIndex] || activePack.flashcards[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activePack.codeSnippet.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const submitQuestion = async (promptText?: string) => {
    const q = (promptText ?? chatInput).trim();
    if (!q || chatLoading) return;
    setChatInput("");
    setChatHistory((prev) => [...prev, { role: "user", text: q }]);
    setChatLoading(true);

    try {
      const snippets = extractPackContextSnippets(activePack);
      const remote = await askKnowledgeTutor({
        topicSlug: activePack.slug,
        topicTitle: activePack.title,
        question: q,
        contextBlocks: snippets,
      });

      if (remote.ok && remote.answer) {
        const answerText = remote.answer;
        setChatHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            text: answerText,
            citations: remote.citations,
            modeLabel:
              remote.mode === "openai-compatible"
                ? "AI Grounded Tutor"
                : remote.mode === "gemini-grounded"
                ? "Gemini Grounded RAG"
                : "Verified Reference Match",
          },
        ]);
      } else {
        const local = buildLocalGroundedReply(activePack, q);
        setChatHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            text: local.answer,
            citations: local.citations,
            modeLabel: "Verified Reference Match",
          },
        ]);
      }
    } finally {
      setChatLoading(false);
    }
  };

  const nodeById = new Map(activePack.diagramNodes.map((n) => [n.id, n]));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Topic Selector Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 10,
        }}
      >
        {packs.map((pack) => {
          const isSelected = pack.slug === activePack.slug;
          return (
            <button
              key={pack.slug}
              type="button"
              onClick={() => onSelectSlug(pack.slug)}
              className={`tm3-viva-prompt ${isSelected ? "is-selected" : ""}`}
              style={{
                textAlign: "left",
                padding: "12px 14px",
                borderRadius: 10,
                background: isSelected ? "var(--tm3-primary)" : "var(--tm3-surface)",
                color: isSelected ? "#ffffff" : "var(--tm3-ink)",
                border: isSelected ? "1px solid var(--tm3-primary)" : "1px solid var(--tm3-border)",
                cursor: "pointer",
                display: "grid",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  color: isSelected ? "var(--tm3-lime)" : "var(--tm3-primary-ink)",
                }}
              >
                {pack.discipline}
              </span>
              <strong style={{ fontSize: "0.86rem", lineHeight: 1.3 }}>{pack.title}</strong>
            </button>
          );
        })}
      </div>

      {/* Studio Header + Mode Tabs */}
      <div className="tm3-paper-sheet">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "grid", gap: 6 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <Badge tone="green">{activePack.discipline}</Badge>
              {activePack.sources.map((src) => (
                <Badge key={src}>{src}</Badge>
              ))}
            </div>
            <h2 style={{ margin: 0, fontSize: "1.28rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
              {activePack.title}
            </h2>
            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--tm3-text-soft)" }}>
              {activePack.subtitle}
            </p>
          </div>
          <Link
            to="/exam-prep"
            className="tm3-button tm3-button--outline"
            style={{ minHeight: 36, padding: "6px 12px", fontSize: "0.78rem", whiteSpace: "nowrap" }}
          >
            Practise Related Questions <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Topic Studio Synthesis Modes"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            borderTop: "1px solid var(--tm3-border)",
            paddingTop: 12,
          }}
        >
          {[
            { id: "brief" as const, label: "1. Briefing & Exam Traps", icon: BookOpen },
            { id: "visual" as const, label: "2. Visual Concept Map", icon: Network },
            { id: "formulas" as const, label: "3. Equations & Code", icon: Code2 },
            { id: "recall" as const, label: "4. Flashcards & Check", icon: Layers },
            { id: "tutor" as const, label: "5. Ask Topic AI Tutor", icon: MessageSquareText },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={studioTab === id}
              className={`tm3-button ${studioTab === id ? "tm3-button--dark" : "tm3-button--outline"}`}
              style={{ minHeight: 34, padding: "6px 12px", fontSize: "0.78rem" }}
              onClick={() => setStudioTab(id)}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: BRIEFING & EXAM TRAPS */}
      {studioTab === "brief" && (
        <div className="tm3-paper-sheet">
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              background: "var(--tm3-primary-soft)",
              border: "1px solid var(--tm3-border-strong)",
              fontSize: "0.95rem",
              lineHeight: 1.65,
              color: "var(--tm3-ink)",
            }}
          >
            <strong style={{ display: "block", fontSize: "0.76rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-primary-ink)", marginBottom: 6 }}>
              Physical Intuition & Core Synthesis
            </strong>
            <MathText text={activePack.briefMarkdown} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: 14 }}>
            {activePack.studyGuideSections.map((sec) => (
              <div
                key={sec.heading}
                style={{
                  padding: 16,
                  borderRadius: 10,
                  background: "var(--tm3-surface-muted)",
                  border: "1px solid var(--tm3-border)",
                  display: "grid",
                  gap: 10,
                  alignContent: "start",
                }}
              >
                <h3 style={{ margin: 0, fontSize: "0.94rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                  {sec.heading}
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8, fontSize: "0.84rem", lineHeight: 1.55, color: "var(--tm3-text)" }}>
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>
                      <MathText text={b} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: VISUAL CONCEPT MAP */}
      {studioTab === "visual" && (
        <div className="tm3-paper-sheet">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <strong style={{ fontSize: "0.96rem", color: "var(--tm3-ink)" }}>Interactive Causal Flow</strong>
              <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "var(--tm3-text-soft)" }}>
                Select any node in the concept map to inspect its engineering mechanism and dependencies.
              </p>
            </div>
          </div>

          <div
            style={{
              position: "relative",
              width: "100%",
              overflowX: "auto",
              borderRadius: 12,
              background: "var(--tm3-surface-muted)",
              border: "1px solid var(--tm3-border)",
              padding: 12,
            }}
          >
            <svg
              viewBox="0 0 800 320"
              role="img"
              aria-label={`Concept flow diagram for ${activePack.title}`}
              style={{ width: "100%", minWidth: 540, height: "auto", display: "block" }}
            >
              <defs>
                <marker id="tm3-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="var(--tm3-primary-ink)" />
                </marker>
              </defs>

              {activePack.diagramEdges.map((edge, idx) => {
                const from = nodeById.get(edge.from);
                const to = nodeById.get(edge.to);
                if (!from || !to) return null;
                const x1 = (from.x / 100) * 800;
                const y1 = (from.y / 100) * 320;
                const x2 = (to.x / 100) * 800;
                const y2 = (to.y / 100) * 320;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;
                return (
                  <g key={idx}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="var(--tm3-primary-ink)"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      markerEnd="url(#tm3-arrow)"
                      opacity="0.7"
                    />
                    {edge.label && (
                      <text
                        x={mx}
                        y={my - 8}
                        textAnchor="middle"
                        fill="var(--tm3-text-soft)"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {edge.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {activePack.diagramNodes.map((node) => {
                const cx = (node.x / 100) * 800;
                const cy = (node.y / 100) * 320;
                const active = node.id === activeNode?.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={cx - 96}
                      y={cy - 34}
                      width="192"
                      height="68"
                      rx="10"
                      fill={active ? "var(--tm3-primary)" : "var(--tm3-surface)"}
                      stroke={active ? "var(--tm3-lime)" : "var(--tm3-border-strong)"}
                      strokeWidth={active ? "2.5" : "1.5"}
                    />
                    <text
                      x={cx}
                      y={cy - 10}
                      textAnchor="middle"
                      fill={active ? "var(--tm3-lime)" : "var(--tm3-primary-ink)"}
                      fontSize="10"
                      fontWeight="800"
                    >
                      {node.role.toUpperCase()}
                    </text>
                    <text
                      x={cx}
                      y={cy + 12}
                      textAnchor="middle"
                      fill={active ? "#ffffff" : "var(--tm3-ink)"}
                      fontSize="12"
                      fontWeight="700"
                    >
                      {node.label.length > 28 ? `${node.label.slice(0, 26)}…` : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeNode && (
            <div
              style={{
                padding: 16,
                borderRadius: 10,
                background: "var(--tm3-primary-soft)",
                border: "1px solid var(--tm3-border-strong)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <Badge tone="green">{activeNode.role}</Badge>
                <strong style={{ color: "var(--tm3-ink)" }}>{activeNode.label}</strong>
              </div>
              <p style={{ margin: 0, fontSize: "0.86rem", lineHeight: 1.55, color: "var(--tm3-ink)" }}>
                {activeNode.detail}
              </p>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: EQUATIONS & VERIFICATION CODE */}
      {studioTab === "formulas" && (
        <div className="tm3-paper-sheet">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 14, minWidth: 0 }}>
            {activePack.formulaCards.map((fc) => (
              <div
                key={fc.label}
                style={{
                  padding: 16,
                  borderRadius: 10,
                  background: "var(--tm3-surface-muted)",
                  border: "1px solid var(--tm3-border)",
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr)",
                  gap: 8,
                  minWidth: 0,
                  maxWidth: "100%",
                  boxSizing: "border-box",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, minWidth: 0 }}>
                  <strong style={{ fontSize: "0.9rem", color: "var(--tm3-ink)", overflowWrap: "anywhere" }}>{fc.label}</strong>
                  <Badge>{fc.units}</Badge>
                </div>
                <div style={{ padding: "8px 10px", borderRadius: 8, background: "var(--tm3-surface)", color: "var(--tm3-primary-ink)", minWidth: 0, maxWidth: "100%", overflowX: "auto" }}>
                  <MathText text={fc.latex} />
                </div>
                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--tm3-text-soft)", lineHeight: 1.5, overflowWrap: "anywhere" }}>
                  <MathText text={fc.note} />
                </p>
              </div>
            ))}
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 10,
              background: "#0b1714",
              color: "#e6f5ee",
              border: "1px solid var(--tm3-border)",
              display: "grid",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <strong style={{ fontSize: "0.86rem", color: "var(--tm3-lime)" }}>
                {activePack.codeSnippet.title} ({activePack.codeSnippet.language})
              </strong>
              <button
                type="button"
                className="tm3-button tm3-button--outline-light"
                style={{ minHeight: 30, padding: "4px 10px", fontSize: "0.74rem" }}
                onClick={handleCopyCode}
              >
                {copiedCode ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                {copiedCode ? "Copied" : "Copy Snippet"}
              </button>
            </div>
            <pre style={{ margin: 0, overflowX: "auto", fontSize: "0.8rem", lineHeight: 1.5, fontFamily: "monospace" }}>
              <code>{activePack.codeSnippet.code}</code>
            </pre>
          </div>
        </div>
      )}

      {/* MODE 4: ACTIVE RECALL FLASHCARDS & CHECK */}
      {studioTab === "recall" && (
        <div className="tm3-paper-sheet">
          {currentCard && (
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <strong style={{ fontSize: "0.94rem", color: "var(--tm3-ink)" }}>
                  Active Recall Flashcard ({cardIndex + 1} / {activePack.flashcards.length})
                </strong>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="tm3-button tm3-button--outline"
                    style={{ minHeight: 32, padding: "4px 12px", fontSize: "0.76rem" }}
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => (i - 1 + activePack.flashcards.length) % activePack.flashcards.length);
                    }}
                  >
                    Prev Card
                  </button>
                  <button
                    type="button"
                    className="tm3-button tm3-button--outline"
                    style={{ minHeight: 32, padding: "4px 12px", fontSize: "0.76rem" }}
                    onClick={() => {
                      setFlipped(false);
                      setCardIndex((i) => (i + 1) % activePack.flashcards.length);
                    }}
                  >
                    Next Card
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                style={{
                  textAlign: "left",
                  padding: 22,
                  borderRadius: 12,
                  border: "1.5px solid var(--tm3-border-strong)",
                  background: flipped ? "var(--tm3-primary-soft)" : "var(--tm3-surface-muted)",
                  color: "var(--tm3-ink)",
                  cursor: "pointer",
                  display: "grid",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Badge tone={flipped ? "green" : "gold"}>{flipped ? "Verified Answer" : "Prompt (Click to Flip)"}</Badge>
                  <RotateCw size={15} aria-hidden="true" />
                </div>
                <div style={{ fontSize: "0.98rem", fontWeight: 700, lineHeight: 1.55 }}>
                  <MathText text={flipped ? currentCard.back : currentCard.front} />
                </div>
              </button>
            </div>
          )}

          <div style={{ display: "grid", gap: 12, borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
            <strong style={{ fontSize: "0.94rem", color: "var(--tm3-ink)" }}>Quick Diagnostic Check</strong>
            {activePack.quickCheck.map((q, qIdx) => {
              const chosen = quizAnswers[qIdx];
              const answered = typeof chosen === "number";
              const correct = chosen === q.correctIndex;
              return (
                <div
                  key={qIdx}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: "var(--tm3-surface-muted)",
                    border: "1px solid var(--tm3-border)",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--tm3-ink)" }}>
                    {qIdx + 1}. <MathText text={q.question} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8 }}>
                    {q.options.map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`tm3-button ${picked ? "tm3-button--dark" : "tm3-button--outline"}`}
                          style={{ minHeight: 36, padding: "6px 12px", fontSize: "0.8rem", justifyContent: "flex-start" }}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <div
                      role="status"
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: correct ? "var(--tm3-primary-soft)" : "var(--tm3-danger-soft)",
                        fontSize: "0.82rem",
                        color: "var(--tm3-ink)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 8,
                      }}
                    >
                      {correct ? <CheckCircle2 size={16} color="var(--tm3-primary-ink)" /> : <XCircle size={16} color="var(--tm3-danger)" />}
                      <span><MathText text={q.explanation} /></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 5: GROUNDED TOPIC AI TUTOR */}
      {studioTab === "tutor" && (
        <div className="tm3-paper-sheet">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <div>
              <strong style={{ fontSize: "0.96rem", color: "var(--tm3-ink)", display: "flex", alignItems: "center", gap: 6 }}>
                <Sparkles size={15} aria-hidden="true" /> Grounded Topic Tutor
              </strong>
              <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: "var(--tm3-text-soft)" }}>
                Scoped strictly to verified citations in this pack ({activePack.sources.join(" · ")}).
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {activePack.suggestedQuestions.map((sq) => (
              <button
                key={sq}
                type="button"
                className="tm3-button tm3-button--outline"
                style={{ minHeight: 30, padding: "4px 10px", fontSize: "0.74rem" }}
                onClick={() => void submitQuestion(sq)}
              >
                {sq}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr)",
              gap: 10,
              maxHeight: 360,
              overflowY: "auto",
              overflowX: "hidden",
              padding: 14,
              borderRadius: 10,
              background: "var(--tm3-surface-muted)",
              border: "1px solid var(--tm3-border)",
              minWidth: 0,
            }}
          >
            {chatHistory.map((turn, idx) => (
              <div
                key={idx}
                style={{
                  justifySelf: turn.role === "user" ? "end" : "start",
                  maxWidth: "92%",
                  minWidth: 0,
                  boxSizing: "border-box",
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: turn.role === "user" ? "var(--tm3-primary)" : "var(--tm3-surface)",
                  color: turn.role === "user" ? "#ffffff" : "var(--tm3-ink)",
                  border: "1px solid var(--tm3-border)",
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr)",
                  gap: 6,
                }}
              >
                {turn.modeLabel && (
                  <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>
                    {turn.modeLabel}
                  </span>
                )}
                <div style={{ fontSize: "0.86rem", lineHeight: 1.55, whiteSpace: "pre-line", minWidth: 0, overflowWrap: "anywhere", wordBreak: "break-word" }}>
                  <MathText text={turn.text} />
                </div>
                {turn.citations && turn.citations.length > 0 && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {turn.citations.map((c) => (
                      <Badge key={c}>{c}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuestion();
            }}
            style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
          >
            <input
              type="text"
              aria-label="Ask a grounded question about this topic"
              placeholder="Ask about formulas, assumptions, exam traps, or standards..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              style={{ flex: "1 1 260px", height: 40, borderRadius: 8, paddingInline: 12, fontSize: "0.86rem" }}
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="tm3-button tm3-button--dark"
              style={{ minHeight: 40, padding: "8px 16px", fontSize: "0.82rem" }}
            >
              <Send size={14} aria-hidden="true" />
              {chatLoading ? "Checking..." : "Ask Tutor"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
